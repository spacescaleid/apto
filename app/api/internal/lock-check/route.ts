import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const internalKey = request.headers.get("x-internal-key")
    if (internalKey !== process.env.INTERNAL_API_KEY) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const tokoId = searchParams.get("tokoId")

    if (!tokoId) {
      return NextResponse.json({ allowed: false, reason: "NO_TOKO" })
    }

    const toko = await db.toko.findUnique({ where: { id: tokoId } })
    if (!toko) {
      return NextResponse.json({ allowed: false, reason: "NO_TOKO" })
    }

    const now = new Date()
    const graceDeadline = new Date(toko.jatuhTempo)
    graceDeadline.setDate(graceDeadline.getDate() + toko.gracePeriodHari)

    const msPerDay = 1000 * 60 * 60 * 24
    const daysRemaining = Math.ceil(
      (new Date(toko.jatuhTempo).getTime() - now.getTime()) / msPerDay
    )

    // Update lastRunAt kalau masih valid
    if (now < graceDeadline && toko.statusAktif) {
      await db.toko.update({
        where: { id: tokoId },
        data: { lastRunAt: now },
      })

      return NextResponse.json({
        allowed: true,
        status: toko.tipeAkses,
        daysRemaining,
      })
    }

    return NextResponse.json({
      allowed: false,
      reason: "EXPIRED",
      daysRemaining,
    })
  } catch (error) {
    console.error("Lock check error:", error)
    return NextResponse.json({ allowed: true, reason: "ERROR" })
  }
}