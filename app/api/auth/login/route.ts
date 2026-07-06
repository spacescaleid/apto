import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { verifyPin, createSession, setSessionCookie } from "@/lib/auth"
import { z } from "zod"

const loginSchema = z.object({
  telepon: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .regex(/^[0-9]+$/, "Hanya angka"),
  pin: z
    .string()
    .length(6, "PIN harus 6 digit")
    .regex(/^\d+$/, "PIN harus angka"),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { telepon, pin } = loginSchema.parse(body)

    // Normalisasi telepon
    let normalizedPhone = telepon.trim()
    if (normalizedPhone.startsWith("0")) {
      normalizedPhone = "62" + normalizedPhone.slice(1)
    } else if (normalizedPhone.startsWith("8")) {
      normalizedPhone = "62" + normalizedPhone
    }

    // Cari toko berdasarkan telepon
    const toko = await db.toko.findUnique({
      where: { telepon: normalizedPhone },
      include: {
        users: {
          where: { aktif: true },
        },
      },
    })

    if (!toko) {
      return NextResponse.json(
        { error: "Nomor telepon tidak terdaftar" },
        { status: 401 }
      )
    }

    if (!toko.statusAktif) {
      return NextResponse.json(
        { error: "Toko tidak aktif. Hubungi operator." },
        { status: 403 }
      )
    }

    // Cek PIN di semua user toko ini
    let matchedUser = null
    for (const user of toko.users) {
      const isMatch = await verifyPin(pin, user.pin)
      if (isMatch) {
        matchedUser = user
        break
      }
    }

    if (!matchedUser) {
      return NextResponse.json({ error: "PIN salah" }, { status: 401 })
    }

    // Cek jatuh tempo (trial atau langganan)
    const now = new Date()
    const jatuhTempo = new Date(toko.jatuhTempo)
    const graceDeadline = new Date(jatuhTempo)
    graceDeadline.setDate(graceDeadline.getDate() + toko.gracePeriodHari)

    if (now > graceDeadline) {
      return NextResponse.json(
        { error: "Masa berlaku toko sudah berakhir. Hubungi operator." },
        { status: 403 }
      )
    }

    // Buat session
    const token = await createSession({
      userId: matchedUser.id,
      tokoId: toko.id,
      role: matchedUser.role,
      nama: matchedUser.nama,
    })

    await setSessionCookie(token)

    return NextResponse.json({
      success: true,
      user: {
        nama: matchedUser.nama,
        role: matchedUser.role,
        toko: toko.nama,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("Login error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}