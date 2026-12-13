import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession, hashPassword } from "@/lib/adminAuth"
import { z } from "zod"

const createSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter"),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(30)
    .regex(/^[a-z0-9_]+$/, "Hanya huruf kecil, angka, underscore"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  nomorWA: z
    .string()
    .min(10, "Nomor WA minimal 10 digit")
    .regex(/^[0-9]+$/, "Hanya angka")
    .optional(),
})

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admins = await db.admin.findMany({
      select: {
        id: true,
        nama: true,
        username: true,
        nomorWA: true,
        aktif: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    })

    return NextResponse.json({ admins })
  } catch (error) {
    console.error("GET admins error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = createSchema.parse(body)

    // Normalisasi nomor WA (opsional)
    let nomorWA: string | undefined
    if (data.nomorWA) {
      nomorWA = data.nomorWA.trim()
      if (nomorWA.startsWith("0")) nomorWA = "62" + nomorWA.slice(1)
      else if (nomorWA.startsWith("8")) nomorWA = "62" + nomorWA
    }

    // Cek duplikat
    const existing = await db.admin.findFirst({
      where: {
        OR: [
          { username: data.username.toLowerCase().trim() },
          ...(nomorWA ? [{ nomorWA }] : []),
        ],
      },
    })

    if (existing) {
      if (existing.username === data.username.toLowerCase().trim()) {
        return NextResponse.json(
          { error: "Username sudah dipakai" },
          { status: 400 }
        )
      }
      return NextResponse.json(
        { error: "Nomor WA sudah dipakai admin lain" },
        { status: 400 }
      )
    }

    const admin = await db.admin.create({
      data: {
        nama: data.nama.trim(),
        username: data.username.toLowerCase().trim(),
        password: await hashPassword(data.password),
        nomorWA: nomorWA || null,
      },
      select: {
        id: true,
        nama: true,
        username: true,
        nomorWA: true,
        aktif: true,
        createdAt: true,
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
    console.error("Create admin error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}