import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { verifyPassword, createAdminSession } from "@/lib/adminAuth"
import { z } from "zod"

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = loginSchema.parse(body)

    const admin = await db.admin.findUnique({
      where: { username: username.toLowerCase().trim() },
    })

    if (!admin) {
      return NextResponse.json(
        { error: "Username atau password salah" },
        { status: 401 }
      )
    }

    const isValid = await verifyPassword(password, admin.password)
    if (!isValid) {
      return NextResponse.json(
        { error: "Username atau password salah" },
        { status: 401 }
      )
    }

    await createAdminSession({
      adminId: admin.id,
      username: admin.username,
      nama: admin.nama,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Admin login error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}