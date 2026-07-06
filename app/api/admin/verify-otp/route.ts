import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { createAdminSession } from "@/lib/adminAuth"
import { z } from "zod"

const verifySchema = z.object({
  username: z.string().min(1),
  kode: z.string().length(6, "Kode harus 6 digit").regex(/^\d+$/, "Hanya angka"),
})

const MAX_ATTEMPTS = 5

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, kode } = verifySchema.parse(body)

    // Cari admin
        const admin = await db.admin.findUnique({
      where: { username: username.toLowerCase().trim() },
    })

    if (!admin || !admin.aktif) {
      return NextResponse.json(
        { error: "Username atau kode salah" },
        { status: 401 }
      )
    }

    // Cari OTP aktif untuk admin ini
    const now = new Date()
    const otp = await db.adminOtp.findFirst({
      where: {
        adminId: admin.id,
        digunakan: false,
      },
      orderBy: { createdAt: "desc" },
    })

    if (!otp) {
      return NextResponse.json(
        { error: "OTP tidak ditemukan. Minta OTP baru." },
        { status: 400 }
      )
    }

    // Cek expired
    if (now > otp.expiredAt) {
      await db.adminOtp.update({
        where: { id: otp.id },
        data: { digunakan: true },
      })
      return NextResponse.json(
        { error: "OTP kadaluarsa. Minta OTP baru." },
        { status: 400 }
      )
    }

    // Cek attempts
    if (otp.attempts >= MAX_ATTEMPTS) {
      await db.adminOtp.update({
        where: { id: otp.id },
        data: { digunakan: true },
      })
      return NextResponse.json(
        { error: "Terlalu banyak percobaan salah. Minta OTP baru." },
        { status: 429 }
      )
    }

    // Verify kode
    if (otp.kode !== kode) {
      await db.adminOtp.update({
        where: { id: otp.id },
        data: { attempts: otp.attempts + 1 },
      })

      const remaining = MAX_ATTEMPTS - (otp.attempts + 1)
      return NextResponse.json(
        {
          error: `Kode salah. Sisa ${remaining} percobaan.`,
        },
        { status: 401 }
      )
    }

    // Sukses — mark OTP as used
    await db.adminOtp.update({
      where: { id: otp.id },
      data: { digunakan: true },
    })

    // Create session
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
    console.error("Verify OTP error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}