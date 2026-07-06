import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { generateOtp } from "@/lib/adminAuth"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { templateAdminOtp } from "@/lib/wa/templates"
import { z } from "zod"

const requestSchema = z.object({
  username: z.string().min(1, "Username harus diisi"),
})

const OTP_DURATION_MINUTES = 5
const MAX_ACTIVE_OTP = 3

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username } = requestSchema.parse(body)

    const admin = await db.admin.findUnique({
      where: { username: username.toLowerCase().trim() },
    })

    if (!admin || !admin.aktif) {
      await new Promise((r) => setTimeout(r, 1000))
      return NextResponse.json({
        success: true,
        message: "Jika username terdaftar, OTP akan dikirim ke WhatsApp.",
      })
    }

    // DEBUG - Cek data admin
    console.log("========== DEBUG OTP ==========")
    console.log("Username:", admin.username)
    console.log("Admin ID:", admin.id)
    console.log("Nomor WA (dari DB):", admin.nomorWA)
    console.log("Nama:", admin.nama)
    console.log("===============================")

    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000)
    const recentOtps = await db.adminOtp.count({
      where: {
        adminId: admin.id,
        createdAt: { gte: fifteenMinAgo },
      },
    })

    if (recentOtps >= MAX_ACTIVE_OTP) {
      return NextResponse.json(
        {
          error: "Terlalu banyak permintaan OTP. Tunggu 15 menit.",
        },
        { status: 429 }
      )
    }

    await db.adminOtp.updateMany({
      where: {
        adminId: admin.id,
        digunakan: false,
      },
      data: { digunakan: true },
    })

    const kode = generateOtp()
    const expiredAt = new Date(Date.now() + OTP_DURATION_MINUTES * 60 * 1000)

    await db.adminOtp.create({
      data: {
        adminId: admin.id,
        kode,
        expiredAt,
      },
    })

    // DEBUG - Cek target sebelum kirim
    console.log("========== KIRIM OTP ==========")
    console.log("Target WA:", admin.nomorWA)
    console.log("Kode OTP:", kode)
    console.log("===============================")

    const waResult = await sendWhatsApp({
      target: admin.nomorWA,
      message: templateAdminOtp({
        nama: admin.nama,
        kode,
        menit: OTP_DURATION_MINUTES,
      }),
    })

    // DEBUG - Cek hasil kirim
    console.log("========== HASIL FONNTE ==========")
    console.log("Success:", waResult.success)
    console.log("Data:", waResult.data)
    console.log("Error:", waResult.error)
    console.log("==================================")

    if (!waResult.success) {
      console.error("Failed to send OTP:", waResult.error)
      return NextResponse.json(
        { error: "Gagal kirim OTP. Coba lagi." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "OTP terkirim ke WhatsApp. Berlaku 5 menit.",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Request OTP error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}