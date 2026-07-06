import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { z } from "zod"

const verifySchema = z.object({
  telepon: z.string().min(10),
  kode: z
    .string()
    .length(6, "Kode harus 6 digit")
    .regex(/^\d+$/, "Hanya angka"),
})

const MAX_ATTEMPTS = 5

function normalizePhone(phone: string): string {
  let telepon = phone.trim()
  if (telepon.startsWith("0")) {
    telepon = "62" + telepon.slice(1)
  } else if (telepon.startsWith("8")) {
    telepon = "62" + telepon
  }
  return telepon
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { telepon, kode } = verifySchema.parse(body)

    const normalized = normalizePhone(telepon)

    const now = new Date()
    const otp = await db.tokoRegisterOtp.findFirst({
      where: {
        telepon: normalized,
        verified: false,
      },
      orderBy: { createdAt: "desc" },
    })

    if (!otp) {
      return NextResponse.json(
        { error: "OTP tidak ditemukan. Minta OTP baru." },
        { status: 400 }
      )
    }

    if (now > otp.expiredAt) {
      await db.tokoRegisterOtp.update({
        where: { id: otp.id },
        data: { verified: true },
      })
      return NextResponse.json(
        { error: "OTP kadaluarsa. Minta OTP baru." },
        { status: 400 }
      )
    }

    if (otp.attempts >= MAX_ATTEMPTS) {
      await db.tokoRegisterOtp.update({
        where: { id: otp.id },
        data: { verified: true },
      })
      return NextResponse.json(
        { error: "Terlalu banyak percobaan salah. Minta OTP baru." },
        { status: 429 }
      )
    }

    if (otp.kode !== kode) {
      await db.tokoRegisterOtp.update({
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

    // Mark verified
    await db.tokoRegisterOtp.update({
      where: { id: otp.id },
      data: { verified: true },
    })

    return NextResponse.json({
      success: true,
      telepon: normalized,
      verificationToken: otp.id, // digunakan di step register final
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Verify register OTP error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}