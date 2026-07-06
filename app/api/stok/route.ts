import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const stokMasukSchema = z.object({
  produkId: z.string(),
  jumlah: z.number().int().positive("Jumlah harus lebih dari 0"),
  catatan: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = stokMasukSchema.parse(body)

    // Cek produk milik toko
    const produk = await db.produk.findUnique({
      where: { id: data.produkId },
    })

    if (!produk || produk.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      )
    }

    // Update stok
    const updated = await db.produk.update({
      where: { id: data.produkId },
      data: { stok: { increment: data.jumlah } },
    })

    return NextResponse.json({
      success: true,
      stokBaru: updated.stok,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("POST stok error:", error)
    return NextResponse.json({ error: "Gagal update stok" }, { status: 500 })
  }
}