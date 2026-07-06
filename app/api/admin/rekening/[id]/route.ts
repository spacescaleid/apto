import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"
import { z } from "zod"

const updateSchema = z.object({
  bank: z.string().min(1).optional(),
  nomor: z.string().min(5).optional(),
  atasNama: z.string().min(2).optional(),
  catatan: z.string().optional(),
  aktif: z.boolean().optional(),
})

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = updateSchema.parse(body)

    const existing = await db.rekening.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Rekening tidak ditemukan" }, { status: 404 })
    }

    const rekening = await db.rekening.update({
      where: { id },
      data: {
        bank: data.bank?.trim(),
        nomor: data.nomor?.trim(),
        atasNama: data.atasNama?.trim(),
        catatan: data.catatan?.trim(),
        aktif: data.aktif,
      },
    })

    return NextResponse.json({ success: true, rekening })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Update rekening error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    await db.rekening.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete rekening error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}