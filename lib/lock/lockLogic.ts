import { db } from "@/lib/db"

export interface TokoAccess {
  allowed: boolean
  reason?: "NO_TOKO" | "EXPIRED" | "INACTIVE" | "ERROR"
  status?: string
  daysRemaining?: number
}

const MS_PER_MINUTE = 60 * 1000

// Refactor dari HTTP self-fetch: di serverless, memanggil URL request sendiri
// boros dan rapuh. Query langsung lebih sederhana dan cepat.
export async function checkTokoAccess(tokoId: string): Promise<TokoAccess> {
  try {
    const toko = await db.toko.findUnique({ where: { id: tokoId } })

    if (!toko) return { allowed: false, reason: "NO_TOKO" }

    const now = new Date()
    const graceDeadline = new Date(toko.jatuhTempo)
    graceDeadline.setDate(graceDeadline.getDate() + toko.gracePeriodHari)

    const daysRemaining = Math.ceil(
      (new Date(toko.jatuhTempo).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
    )

    const stillValid = now < graceDeadline && toko.statusAktif

    if (!stillValid) {
      return {
        allowed: false,
        reason: toko.statusAktif ? "EXPIRED" : "INACTIVE",
        daysRemaining,
      }
    }

    // Throttle update lastRunAt supaya tidak menulis ke DB tiap request.
    const lastRun = toko.lastRunAt?.getTime() ?? 0
    if (now.getTime() - lastRun > 5 * MS_PER_MINUTE) {
      await db.toko.update({
        where: { id: tokoId },
        data: { lastRunAt: now },
      })
    }

    return {
      allowed: true,
      status: toko.tipeAkses,
      daysRemaining,
    }
  } catch (error) {
    console.error("Lock check error:", error)
    // Fail-open: kalau DB bermasalah, jangan kunci user dari tokonya.
    return { allowed: true, reason: "ERROR" }
  }
}
