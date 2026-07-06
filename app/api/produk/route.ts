import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const produkSchema = z.object({
  nama: z.string().min(1, "Nama produk harus diisi").max(100),
  harga: z.number().int().positive("Harga harus lebih dari 0"),
  hargaModal: z.number().int().min(0).nullable().optional(),
  stok: z.number().int().min(0),
  stokMinimal: z.number().int().min(0),
  barcode: z.string().nullable().optional(),
  satuan: z.string().min(1),
  kategoriId: z.string().nullable().optional(),
})

// GET all produk
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const produk = await db.produk.findMany({
      where: { tokoId: session.tokoId },
      include: { kategori: true },
      orderBy: [{ aktif: "desc" }, { nama: "asc" }],
    })

    return NextResponse.json({ produk })
  } catch (error) {
    console.error("GET produk error:", error)
    return NextResponse.json(
      { error: "Gagal mengambil data" },
      { status: 500 }
    )
  }
}

// POST create produk
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa menambah produk" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = produkSchema.parse(body)

    // Cek duplikat barcode
    if (data.barcode) {
      const existing = await db.produk.findFirst({
        where: {
          tokoId: session.tokoId,
          barcode: data.barcode,
          aktif: true,
        },
      })

      if (existing) {
        return NextResponse.json(
          { error: `Barcode sudah digunakan oleh produk "${existing.nama}"` },
          { status: 400 }
        )
      }
    }

    const produk = await db.produk.create({
      data: {
        tokoId: session.tokoId,
        nama: data.nama,
        harga: data.harga,
        hargaModal: data.hargaModal || null,
        stok: data.stok,
        stokMinimal: data.stokMinimal,
        barcode: data.barcode || null,
        satuan: data.satuan,
        kategoriId: data.kategoriId || null,
      },
      include: { kategori: true },
    })

    return NextResponse.json({ success: true, produk })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("POST produk error:", error)
    return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 })
  }
}