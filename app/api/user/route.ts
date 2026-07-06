import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession, hashPin } from "@/lib/auth"
import { z } from "zod"

const userSchema = z.object({
  nama: z.string().min(1, "Nama harus diisi").max(100),
  pin: z.string().length(6, "PIN harus 6 digit").regex(/^\d+$/, "PIN harus angka"),
  role: z.enum(["OWNER", "KASIR"]),
})

// GET all users
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa lihat daftar kasir" },
        { status: 403 }
      )
    }

    const users = await db.user.findMany({
      where: { tokoId: session.tokoId },
      select: {
        id: true,
        nama: true,
        role: true,
        aktif: true,
        createdAt: true,
      },
      orderBy: [{ role: "asc" }, { nama: "asc" }],
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error("GET users error:", error)
    return NextResponse.json({ error: "Gagal ambil data" }, { status: 500 })
  }
}

// POST create user (kasir)
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa tambah kasir" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = userSchema.parse(body)

    // Cek duplikat PIN di toko ini
    const users = await db.user.findMany({
      where: { tokoId: session.tokoId, aktif: true },
    })

    const bcrypt = await import("bcryptjs")
    for (const u of users) {
      const match = await bcrypt.compare(data.pin, u.pin)
      if (match) {
        return NextResponse.json(
          { error: "PIN sudah dipakai user lain, gunakan PIN berbeda" },
          { status: 400 }
        )
      }
    }

    const user = await db.user.create({
      data: {
        tokoId: session.tokoId,
        nama: data.nama.trim(),
        pin: await hashPin(data.pin),
        role: data.role,
      },
      select: {
        id: true,
        nama: true,
        role: true,
        aktif: true,
        createdAt: true,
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

    console.error("POST user error:", error)
    return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 })
  }
}