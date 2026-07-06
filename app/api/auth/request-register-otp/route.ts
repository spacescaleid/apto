import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { templateRegisterOtp } from "@/lib/wa/templates"
import { z } from "zod"

const requestSchema = z.object({
  telepon: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .max(15)
    .regex(/^[0-9]+$/, "Hanya angka"),
})

const OTP_DURATION_MINUTES = 5
const MAX_ACTIVE_OTP = 3

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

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
    const { telepon } = requestSchema.parse(body)

    const normalized = normalizePhone(telepon)

    // Cek apakah nomor sudah terdaftar
    const existingToko = await db.toko.findUnique({
      where: { telepon: normalized },
    })

    if (existingToko) {
      return NextResponse.json(
        {
          error:
            "Nomor ini sudah terdaftar. Silakan login atau gunakan nomor lain.",
        },
        { status: 400 }
      )
    }

    // Rate limit: cek OTP dalam 15 menit terakhir
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000)
    const recentOtps = await db.tokoRegisterOtp.count({
      where: {
        telepon: normalized,
        createdAt: { gte: fifteenMinAgo },
      },
    })

    if (recentOtps >= MAX_ACTIVE_OTP) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak permintaan OTP. Tunggu 15 menit lalu coba lagi.",
        },
        { status: 429 }
      )
    }

    // Invalidate OTP lama yang belum verified
    await db.tokoRegisterOtp.updateMany({
      where: {
        telepon: normalized,
        verified: false,
      },
      data: { verified: true },
    })

    // Generate OTP baru
    const kode = generateOtp()
    const expiredAt = new Date(Date.now() + OTP_DURATION_MINUTES * 60 * 1000)

    await db.tokoRegisterOtp.create({
      data: {
        telepon: normalized,
        kode,
        expiredAt,
      },
    })

    // Kirim via WhatsApp
    const waResult = await sendWhatsApp({
      target: normalized,
      message: templateRegisterOtp({
        kode,
        menit: OTP_DURATION_MINUTES,
      }),
    })

    if (!waResult.success) {
      console.error("Failed to send register OTP:", waResult.error)
      return NextResponse.json(
        {
          error:
            "Gagal kirim OTP ke WhatsApp. Pastikan nomor benar dan terhubung ke WA.",
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "OTP terkirim ke WhatsApp. Berlaku 5 menit.",
      telepon: normalized,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Request register OTP error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}