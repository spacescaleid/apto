import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession, hashPassword } from "@/lib/adminAuth"
import { z } from "zod"

const updateSchema = z.object({
  nama: z.string().min(2).optional(),
  password: z.string().min(8, "Password minimal 8 karakter").optional(),
  nomorWA: z
    .string()
    .min(10)
    .regex(/^[0-9]+$/)
    .optional(),
  aktif: z.boolean().optional(),
})

// PUT — Update admin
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

    const existing = await db.admin.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Admin tidak ditemukan" },
        { status: 404 }
      )
    }

    // Tidak boleh nonaktifkan diri sendiri
    if (existing.id === session.adminId && data.aktif === false) {
      return NextResponse.json(
        { error: "Tidak bisa menonaktifkan akun sendiri" },
        { status: 400 }
      )
    }

    const updateData: {
      nama?: string
      password?: string
      nomorWA?: string
      aktif?: boolean
    } = {}

    if (data.nama) updateData.nama = data.nama.trim()

    if (data.password) {
      updateData.password = await hashPassword(data.password)
    }

    if (data.nomorWA) {
      let nomorWA = data.nomorWA.trim()
      if (nomorWA.startsWith("0")) nomorWA = "62" + nomorWA.slice(1)
      else if (nomorWA.startsWith("8")) nomorWA = "62" + nomorWA

      // Cek duplikat (kecuali diri sendiri)
      const duplicate = await db.admin.findFirst({
        where: { nomorWA, NOT: { id } },
      })
      if (duplicate) {
        return NextResponse.json(
          { error: "Nomor WA sudah dipakai admin lain" },
          { status: 400 }
        )
      }
      updateData.nomorWA = nomorWA
    }

    if (typeof data.aktif === "boolean") updateData.aktif = data.aktif

    const admin = await db.admin.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        nama: true,
        username: true,
        nomorWA: true,
        aktif: true,
      },
    })

    return NextResponse.json({ success: true, admin })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Update admin error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

// DELETE — Hapus admin (soft delete via aktif = false)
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

    const existing = await db.admin.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Admin tidak ditemukan" },
        { status: 404 }
      )
    }

    if (existing.id === session.adminId) {
      return NextResponse.json(
        { error: "Tidak bisa menghapus akun sendiri" },
        { status: 400 }
      )
    }

    // Cek apakah ini admin terakhir yang aktif
    const activeCount = await db.admin.count({
      where: { aktif: true },
    })

    if (activeCount <= 1 && existing.aktif) {
      return NextResponse.json(
        { error: "Tidak bisa hapus. Minimal harus ada 1 admin aktif." },
        { status: 400 }
      )
    }

    // Hard delete
    await db.admin.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete admin error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}