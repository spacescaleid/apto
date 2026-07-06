import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { hashPin } from "@/lib/auth"
import { z } from "zod"

const registerSchema = z.object({
  verificationToken: z.string().min(1, "Verifikasi OTP dulu"),
  namaToko: z.string().min(2, "Nama toko minimal 2 karakter").max(100),
  namaOwner: z.string().min(2, "Nama pemilik minimal 2 karakter").max(100),
  telepon: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .max(15)
    .regex(/^[0-9]+$/, "Hanya angka"),
  pin: z
    .string()
    .length(6, "PIN harus 6 digit")
    .regex(/^\d+$/, "PIN harus angka"),
  alamat: z.string().optional(),
})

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
    const data = registerSchema.parse(body)

    const telepon = normalizePhone(data.telepon)

    // Verifikasi bahwa nomor sudah OTP-verified
    const otpRecord = await db.tokoRegisterOtp.findUnique({
      where: { id: data.verificationToken },
    })

    if (!otpRecord || otpRecord.telepon !== telepon || !otpRecord.verified) {
      return NextResponse.json(
        {
          error:
            "Verifikasi OTP tidak valid. Silakan ulang dari step verifikasi nomor.",
        },
        { status: 400 }
      )
    }

    // Cek OTP tidak terlalu lama (max 30 menit setelah verified)
    const otpAgeMs = Date.now() - otpRecord.createdAt.getTime()
    if (otpAgeMs > 30 * 60 * 1000) {
      return NextResponse.json(
        {
          error:
            "Verifikasi sudah kadaluarsa. Silakan ulang dari step verifikasi nomor.",
        },
        { status: 400 }
      )
    }

    // Cek duplikat telepon (double check)
    const existing = await db.toko.findUnique({
      where: { telepon },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Nomor telepon sudah terdaftar. Silakan login." },
        { status: 400 }
      )
    }

    // Buat toko + owner + kategori default
    const result = await db.$transaction(async (tx) => {
      const toko = await tx.toko.create({
        data: {
          nama: data.namaToko.trim(),
          alamat: data.alamat?.trim() || null,
          telepon,
          tipeAkses: "TRIAL",
          statusAktif: true,
          jatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          waNumber: telepon,
        },
      })

      await tx.user.create({
        data: {
          tokoId: toko.id,
          nama: data.namaOwner.trim(),
          pin: await hashPin(data.pin),
          role: "OWNER",
        },
      })

      const kategoriDefault = [
        { nama: "Makanan", urutan: 1 },
        { nama: "Minuman", urutan: 2 },
        { nama: "Snack", urutan: 3 },
        { nama: "Rokok", urutan: 4 },
        { nama: "Sembako", urutan: 5 },
        { nama: "Kebutuhan Rumah", urutan: 6 },
      ]

      for (const k of kategoriDefault) {
        await tx.kategori.create({
          data: {
            tokoId: toko.id,
            nama: k.nama,
            urutan: k.urutan,
          },
        })
      }

      return toko
    })

    // Hapus semua OTP untuk nomor ini (cleanup)
    await db.tokoRegisterOtp.deleteMany({
      where: { telepon },
    })

    return NextResponse.json({
      success: true,
      toko: {
        id: result.id,
        nama: result.nama,
        telepon: result.telepon,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Register error:", error)
    return NextResponse.json(
      { error: "Gagal mendaftar. Coba lagi." },
      { status: 500 }
    )
  }
}