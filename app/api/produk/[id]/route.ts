import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const updateProdukSchema = z.object({
  nama: z.string().min(1).max(100).optional(),
  harga: z.number().int().positive().optional(),
  hargaModal: z.number().int().min(0).nullable().optional(),
  stok: z.number().int().min(0).optional(),
  stokMinimal: z.number().int().min(0).optional(),
  barcode: z.string().nullable().optional(),
  satuan: z.string().min(1).optional(),
  kategoriId: z.string().nullable().optional(),
  aktif: z.boolean().optional(),
})

// PUT update produk
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa mengubah produk" },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const data = updateProdukSchema.parse(body)

    // Cek produk milik toko ini
    const existing = await db.produk.findUnique({ where: { id } })
    if (!existing || existing.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      )
    }

    const produk = await db.produk.update({
      where: { id },
      data,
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

    console.error("PUT produk error:", error)
    return NextResponse.json({ error: "Gagal mengupdate" }, { status: 500 })
  }
}

// DELETE (soft delete — set aktif = false)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa menghapus produk" },
        { status: 403 }
      )
    }

    const { id } = await params

    const existing = await db.produk.findUnique({ where: { id } })
    if (!existing || existing.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      )
    }

    // Soft delete
    await db.produk.update({
      where: { id },
      data: { aktif: false },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE produk error:", error)
    return NextResponse.json({ error: "Gagal menghapus" }, { status: 500 })
  }
}