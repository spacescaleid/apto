import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const pelangganSchema = z.object({
  nama: z.string().min(1, "Nama harus diisi").max(100),
  telepon: z.string().optional(),
})

// GET all pelanggan (dengan total hutang)
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pelanggan = await db.pelanggan.findMany({
      where: { tokoId: session.tokoId },
      include: {
        hutang: {
          where: { status: "BELUM_LUNAS" },
          select: { sisa: true },
        },
        _count: {
          select: {
            hutang: { where: { status: "BELUM_LUNAS" } },
          },
        },
      },
      orderBy: { nama: "asc" },
    })

    const withTotal = pelanggan.map((p) => ({
      id: p.id,
      nama: p.nama,
      telepon: p.telepon,
      totalHutang: p.hutang.reduce((sum, h) => sum + h.sisa, 0),
      jumlahHutangAktif: p._count.hutang,
      createdAt: p.createdAt,
    }))

    return NextResponse.json({ pelanggan: withTotal })
  } catch (error) {
    console.error("GET pelanggan error:", error)
    return NextResponse.json(
      { error: "Gagal mengambil data" },
      { status: 500 }
    )
  }
}

// POST create pelanggan
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = pelangganSchema.parse(body)

    const pelanggan = await db.pelanggan.create({
      data: {
        tokoId: session.tokoId,
        nama: data.nama.trim(),
        telepon: data.telepon?.trim() || null,
      },
    })

    return NextResponse.json({ success: true, pelanggan })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("POST pelanggan error:", error)
    return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 })
  }
}