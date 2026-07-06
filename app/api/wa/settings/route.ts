import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const settingsSchema = z.object({
  waNumber: z.string().nullable().optional(),
  waNotifAktif: z.boolean().optional(),
  waLaporanHarian: z.boolean().optional(),
  waAlertStok: z.boolean().optional(),
  waJamLaporan: z.string().optional(),
})

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const toko = await db.toko.findUnique({
      where: { id: session.tokoId },
      select: {
        waNumber: true,
        waNotifAktif: true,
        waLaporanHarian: true,
        waAlertStok: true,
        waJamLaporan: true,
      },
    })

    return NextResponse.json({ settings: toko })
  } catch (error) {
    console.error("GET wa settings error:", error)
    return NextResponse.json({ error: "Gagal ambil data" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa mengubah" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = settingsSchema.parse(body)

    const toko = await db.toko.update({
      where: { id: session.tokoId },
      data: {
        waNumber: data.waNumber?.trim() || null,
        waNotifAktif: data.waNotifAktif,
        waLaporanHarian: data.waLaporanHarian,
        waAlertStok: data.waAlertStok,
        waJamLaporan: data.waJamLaporan,
      },
      select: {
        waNumber: true,
        waNotifAktif: true,
        waLaporanHarian: true,
        waAlertStok: true,
        waJamLaporan: true,
      },
    })

    return NextResponse.json({ success: true, settings: toko })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("PUT wa settings error:", error)
    return NextResponse.json({ error: "Gagal update" }, { status: 500 })
  }
}