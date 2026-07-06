import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"

export async function GET() {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const tokos = await db.toko.findMany({
      include: {
        _count: {
          select: { users: true, transaksi: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const now = new Date()

    const result = tokos.map((t) => {
      const jatuhTempo = new Date(t.jatuhTempo)
      const msPerDay = 1000 * 60 * 60 * 24
      const sisaHari = Math.ceil(
        (jatuhTempo.getTime() - now.getTime()) / msPerDay
      )

      return {
        id: t.id,
        nama: t.nama,
        telepon: t.telepon,
        alamat: t.alamat,
        tipeAkses: t.tipeAkses,
        statusAktif: t.statusAktif,
        tanggalDaftar: t.tanggalDaftar,
        jatuhTempo: t.jatuhTempo,
        sisaHari,
        jumlahUser: t._count.users,
        jumlahTransaksi: t._count.transaksi,
      }
    })

    return NextResponse.json({ tokos: result })
  } catch (error) {
    console.error("Get tokos error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}