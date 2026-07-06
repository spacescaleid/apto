import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const updateSchema = z.object({
  nama: z.string().min(1).max(50).optional(),
  urutan: z.number().int().min(0).optional(),
})

// PUT
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session || session.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = updateSchema.parse(body)

    const existing = await db.kategori.findUnique({ where: { id } })
    if (!existing || existing.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan" },
        { status: 404 }
      )
    }

    const kategori = await db.kategori.update({
      where: { id },
      data: {
        nama: data.nama?.trim(),
        urutan: data.urutan,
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

    console.error("PUT kategori error:", error)
    return NextResponse.json({ error: "Gagal update" }, { status: 500 })
  }
}

// DELETE
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session || session.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const existing = await db.kategori.findUnique({
      where: { id },
      include: { _count: { select: { produk: true } } },
    })

    if (!existing || existing.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan" },
        { status: 404 }
      )
    }

    if (existing._count.produk > 0) {
      return NextResponse.json(
        {
          error: `Kategori masih dipakai oleh ${existing._count.produk} produk. Pindahkan produk ke kategori lain dulu.`,
        },
        { status: 400 }
      )
    }

    await db.kategori.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE kategori error:", error)
    return NextResponse.json({ error: "Gagal hapus" }, { status: 500 })
  }
}