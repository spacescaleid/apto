import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const kategoriSchema = z.object({
  nama: z.string().min(1, "Nama harus diisi").max(50),
  urutan: z.number().int().min(0).optional(),
})

// GET
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const kategori = await db.kategori.findMany({
      where: { tokoId: session.tokoId },
      include: {
        _count: {
          select: { produk: { where: { aktif: true } } },
        },
      },
      orderBy: { urutan: "asc" },
    })

    return NextResponse.json({
      kategori: kategori.map((k) => ({
        id: k.id,
        nama: k.nama,
        urutan: k.urutan,
        jumlahProduk: k._count.produk,
      })),
    })
  } catch (error) {
    console.error("GET kategori error:", error)
    return NextResponse.json({ error: "Gagal ambil data" }, { status: 500 })
  }
}

// POST
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa tambah kategori" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = kategoriSchema.parse(body)

    // Cek duplikat nama
    const existing = await db.kategori.findFirst({
      where: {
        tokoId: session.tokoId,
        nama: { equals: data.nama.trim(), mode: "insensitive" },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Kategori sudah ada" },
        { status: 400 }
      )
    }

    // Auto urutan (kalau tidak diisi)
    let urutan = data.urutan
    if (urutan === undefined) {
      const maxUrutan = await db.kategori.aggregate({
        where: { tokoId: session.tokoId },
        _max: { urutan: true },
      })
      urutan = (maxUrutan._max.urutan || 0) + 1
    }

    const kategori = await db.kategori.create({
      data: {
        tokoId: session.tokoId,
        nama: data.nama.trim(),
        urutan,
      },
    })

    return NextResponse.json({ success: true, kategori })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("POST kategori error:", error)
    return NextResponse.json({ error: "Gagal simpan" }, { status: 500 })
  }
}