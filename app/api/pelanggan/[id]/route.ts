import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const pelanggan = await db.pelanggan.findUnique({
      where: { id },
      include: {
        hutang: {
          include: {
            transaksi: {
              select: {
                nomorStruk: true,
                createdAt: true,
                total: true,
              },
            },
            pembayaran: {
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!pelanggan || pelanggan.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Pelanggan tidak ditemukan" },
        { status: 404 }
      )
    }

    const totalHutang = pelanggan.hutang
      .filter((h) => h.status === "BELUM_LUNAS")
      .reduce((sum, h) => sum + h.sisa, 0)

    return NextResponse.json({
      pelanggan: {
        id: pelanggan.id,
        nama: pelanggan.nama,
        telepon: pelanggan.telepon,
        totalHutang,
        hutang: pelanggan.hutang,
      },
    })
  } catch (error) {
    console.error("GET pelanggan detail error:", error)
    return NextResponse.json(
      { error: "Gagal mengambil data" },
      { status: 500 }
    )
  }
}