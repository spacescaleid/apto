import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const activateSchema = z.object({
  kode: z
    .string()
    .length(6, "Kode harus 6 digit")
    .regex(/^\d+$/, "Kode harus angka"),
})

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { kode } = activateSchema.parse(body)

    // Cari kode
    const pembayaran = await db.pembayaranLangganan.findUnique({
      where: { kode },
      include: { toko: true },
    })

    if (!pembayaran) {
      return NextResponse.json(
        { error: "Kode tidak valid" },
        { status: 400 }
      )
    }

    // Cek kode buat toko yang login ini
    if (pembayaran.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Kode tidak untuk toko ini" },
        { status: 400 }
      )
    }

    // Cek sudah dipakai
    if (pembayaran.digunakan) {
      return NextResponse.json(
        { error: "Kode sudah digunakan" },
        { status: 400 }
      )
    }

    // Cek expired
    const now = new Date()
    if (pembayaran.kodeExpired && now > pembayaran.kodeExpired) {
      return NextResponse.json(
        { error: "Kode sudah kadaluarsa. Minta kode baru." },
        { status: 400 }
      )
    }

    // Extract durasi dari catatan (default 30)
    const durasiMatch = pembayaran.catatan?.match(/Durasi:\s*(\d+)/)
    const durasi = durasiMatch ? parseInt(durasiMatch[1]) : 30

    // Extend jatuhTempo toko
    const toko = pembayaran.toko
    const baseDate = toko.jatuhTempo > now ? toko.jatuhTempo : now
    const newJatuhTempo = new Date(baseDate)
    newJatuhTempo.setDate(newJatuhTempo.getDate() + durasi)

    // Update dalam transaction
    await db.$transaction(async (tx) => {
      await tx.pembayaranLangganan.update({
        where: { id: pembayaran.id },
        data: {
          digunakan: true,
          digunakanAt: now,
        },
      })

      await tx.toko.update({
        where: { id: toko.id },
        data: {
          jatuhTempo: newJatuhTempo,
          tipeAkses: "AKTIF",
          statusAktif: true,
          lastRunAt: now,
        },
      })
    })

    return NextResponse.json({
      success: true,
      durasi,
      jatuhTempoBaru: newJatuhTempo,
      message: `Aktif ${durasi} hari lagi`,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Activate error:", error)
    return NextResponse.json(
      { error: "Gagal aktivasi" },
      { status: 500 }
    )
  }
}