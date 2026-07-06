import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession, hashPin } from "@/lib/auth"
import { z } from "zod"

const updateSchema = z.object({
  nama: z.string().min(1).max(100).optional(),
  pin: z.string().length(6).regex(/^\d+$/).optional(),
  aktif: z.boolean().optional(),
})

// PUT update user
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
        { error: "Hanya pemilik yang bisa mengubah" },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const data = updateSchema.parse(body)

    const existing = await db.user.findUnique({ where: { id } })
    if (!existing || existing.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      )
    }

    // Owner tidak boleh nonaktifkan diri sendiri
    if (existing.id === session.userId && data.aktif === false) {
      return NextResponse.json(
        { error: "Tidak bisa menonaktifkan akun sendiri" },
        { status: 400 }
      )
    }

    const updateData: {
      nama?: string
      pin?: string
      aktif?: boolean
    } = {}
    if (data.nama) updateData.nama = data.nama.trim()
    if (data.pin) updateData.pin = await hashPin(data.pin)
    if (typeof data.aktif === "boolean") updateData.aktif = data.aktif

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        nama: true,
        role: true,
        aktif: true,
      },
    })

    return NextResponse.json({ success: true, user })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("PUT user error:", error)
    return NextResponse.json({ error: "Gagal update" }, { status: 500 })
  }
}