import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const updateTokoSchema = z.object({
  nama: z.string().min(1, "Nama toko harus diisi").max(100),
  alamat: z.string().nullable().optional(),
  telepon: z.string().nullable().optional(),
})

// GET info toko
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const toko = await db.toko.findUnique({
      where: { id: session.tokoId },
    })

    if (!toko) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      )
    }

    // Hitung sisa hari
    const now = new Date()
    const jatuhTempo = new Date(toko.jatuhTempo)
    const graceDeadline = new Date(jatuhTempo)
    graceDeadline.setDate(graceDeadline.getDate() + toko.gracePeriodHari)

    const msPerDay = 1000 * 60 * 60 * 24
    const sisaHari = Math.ceil((jatuhTempo.getTime() - now.getTime()) / msPerDay)
    const sisaGrace = Math.ceil(
      (graceDeadline.getTime() - now.getTime()) / msPerDay
    )

    return NextResponse.json({
      toko: {
        id: toko.id,
        nama: toko.nama,
        alamat: toko.alamat,
        telepon: toko.telepon,
        tipeAkses: toko.tipeAkses,
        statusAktif: toko.statusAktif,
        tanggalDaftar: toko.tanggalDaftar,
        jatuhTempo: toko.jatuhTempo,
        gracePeriodHari: toko.gracePeriodHari,
        sisaHari,
        sisaGrace,
        deviceId: toko.deviceId,
        terakhirOnline: toko.terakhirOnline,
      },
    })
  } catch (error) {
    console.error("GET toko error:", error)
    return NextResponse.json({ error: "Gagal ambil data" }, { status: 500 })
  }
}

// PUT update info toko
export async function PUT(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa mengubah info toko" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = updateTokoSchema.parse(body)

    const toko = await db.toko.update({
      where: { id: session.tokoId },
      data: {
        nama: data.nama,
        alamat: data.alamat?.trim() || null,
        telepon: data.telepon?.trim() || null,
      },
    })

    return NextResponse.json({ success: true, toko })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("PUT toko error:", error)
    return NextResponse.json({ error: "Gagal update" }, { status: 500 })
  }
}