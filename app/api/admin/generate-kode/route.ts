import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"
import { generateKodeUnik } from "@/lib/kode"
import { z } from "zod"

const generateSchema = z.object({
  tokoId: z.string(),
  durasi: z.number().int().positive().default(30),
})

export async function POST(request: Request) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { tokoId, durasi } = generateSchema.parse(body)

    // Cek toko
    const toko = await db.toko.findUnique({ where: { id: tokoId } })
    if (!toko) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      )
    }

    // Cek apakah ada kode aktif yang belum dipakai (belum expired)
    const now = new Date()
    const existingActive = await db.pembayaranLangganan.findFirst({
      where: {
        tokoId,
        digunakan: false,
        kodeExpired: { gt: now },
      },
    })

    if (existingActive) {
      return NextResponse.json({
        success: true,
        kode: existingActive.kode,
        message: "Kode aktif yang sudah ada",
        expiredAt: existingActive.kodeExpired,
      })
    }

    // Generate kode baru
    const kode = await generateKodeUnik()
    const kodeExpired = new Date(now.getTime() + 24 * 60 * 60 * 1000) // 24 jam

    // Periode = bulan-tahun sekarang
    const periode = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${Date.now()}`

    const pembayaran = await db.pembayaranLangganan.create({
      data: {
        tokoId,
        jumlah: 50000,
        periode,
        status: "DIKONFIRMASI",
        kode,
        kodeExpired,
        digunakan: false,
        catatan: `Durasi: ${durasi} hari`,
      },
    })

    return NextResponse.json({
      success: true,
      kode: pembayaran.kode,
      expiredAt: pembayaran.kodeExpired,
      durasi,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Generate kode error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}