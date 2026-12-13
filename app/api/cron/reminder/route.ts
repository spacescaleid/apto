import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import {
  templateReminderExpired,
  templateAdminDigest,
} from "@/lib/wa/templates"

const SUPPORT_WA = process.env.NEXT_PUBLIC_SUPPORT_WA || "6281234567890"

type JenisReminder = "H-7" | "H-3" | "H-1" | "H+0" | "H+1" | "H+3"

const REMINDER_DAYS: Record<JenisReminder, number> = {
  "H-7": 7,
  "H-3": 3,
  "H-1": 1,
  "H+0": 0,
  "H+1": -1,
  "H+3": -3,
}

export async function GET(request: Request) {
  try {
    // Auth cron secret
    const secret = request.headers.get("x-cron-secret")
    if (secret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const results = {
      remindersSent: 0,
      remindersFailed: 0,
      adminDigestSent: false,
      details: [] as Array<{
        tokoId: string
        namaToko: string
        jenis: string
        status: string
        error?: string
      }>,
    }

    const now = new Date()
    const msPerDay = 1000 * 60 * 60 * 24

    // 1. Ambil semua toko aktif dengan owner
    const tokos = await db.toko.findMany({
      where: {
        statusAktif: true,
        telepon: { not: null },
      },
      include: {
        users: {
          where: { role: "OWNER", aktif: true },
          take: 1,
        },
      },
    })

    // 2. Loop tiap toko, cek apakah butuh reminder
    for (const toko of tokos) {
      if (!toko.telepon || toko.users.length === 0) continue

      const owner = toko.users[0]
      const jatuhTempo = new Date(toko.jatuhTempo)
      const sisaHari = Math.ceil(
        (jatuhTempo.getTime() - now.getTime()) / msPerDay
      )

      // Tentukan jenis reminder berdasarkan sisa hari
      let jenisReminder: JenisReminder | null = null
      for (const [jenis, days] of Object.entries(REMINDER_DAYS) as [
        JenisReminder,
        number,
      ][]) {
        if (sisaHari === days) {
          jenisReminder = jenis
          break
        }
      }

      if (!jenisReminder) continue

      // Cek apakah reminder ini sudah pernah dikirim hari ini
      const todayStart = new Date(now)
      todayStart.setHours(0, 0, 0, 0)

      const alreadySent = await db.reminderLog.findFirst({
        where: {
          tokoId: toko.id,
          jenis: jenisReminder,
          createdAt: { gte: todayStart },
          status: "SUKSES",
        },
      })

      if (alreadySent) continue

      // Generate & kirim pesan
      const message = templateReminderExpired({
        namaToko: toko.nama,
        namaOwner: owner.nama,
        sisaHari,
        jatuhTempo,
        jenis: jenisReminder,
        supportWA: SUPPORT_WA,
      })

      const waResult = await sendWhatsApp({
        target: toko.telepon,
        message,
      })

      // Log ke database
      await db.reminderLog.create({
        data: {
          tokoId: toko.id,
          jenis: jenisReminder,
          targetWA: toko.telepon,
          message,
          status: waResult.success ? "SUKSES" : "GAGAL",
          errorMsg: waResult.success ? null : waResult.error,
        },
      })

      if (waResult.success) {
        results.remindersSent++
        results.details.push({
          tokoId: toko.id,
          namaToko: toko.nama,
          jenis: jenisReminder,
          status: "SUKSES",
        })
      } else {
        results.remindersFailed++
        results.details.push({
          tokoId: toko.id,
          namaToko: toko.nama,
          jenis: jenisReminder,
          status: "GAGAL",
          error: waResult.error,
        })
      }

      // Delay 1 detik antar pesan biar tidak dianggap spam
      await new Promise((r) => setTimeout(r, 1000))
    }

    // 3. Kirim daily digest ke semua admin aktif
    const admins = await db.admin.findMany({
      where: { aktif: true },
    })

    if (admins.length > 0) {
      // Hitung stats untuk digest
      const tokosUrgent = tokos
        .filter((t) => {
          const sh = Math.ceil(
            (new Date(t.jatuhTempo).getTime() - now.getTime()) / msPerDay
          )
          return sh >= 0 && sh <= 7
        })
        .map((t) => ({
          nama: t.nama,
          sisaHari: Math.ceil(
            (new Date(t.jatuhTempo).getTime() - now.getTime()) / msPerDay
          ),
          telepon: t.telepon,
        }))

      const tokosExpired = tokos
        .filter((t) => {
          const sh = Math.ceil(
            (new Date(t.jatuhTempo).getTime() - now.getTime()) / msPerDay
          )
          return sh < 0
        })
        .map((t) => ({
          nama: t.nama,
          sisaHari: Math.ceil(
            (new Date(t.jatuhTempo).getTime() - now.getTime()) / msPerDay
          ),
          telepon: t.telepon,
        }))

      const sevenDaysAgo = new Date(now.getTime() - 7 * msPerDay)
      const tokosBaru7Hari = await db.toko.count({
        where: { createdAt: { gte: sevenDaysAgo } },
      })

      const totalRevenueResult = await db.pembayaranLangganan.aggregate({
        where: { digunakan: true },
        _sum: { jumlah: true },
      })
      const totalRevenue = totalRevenueResult._sum.jumlah || 0

      for (const admin of admins) {
        if (!admin.nomorWA) continue

        const digestMessage = templateAdminDigest({
          namaAdmin: admin.nama,
          tokosUrgent,
          tokosExpired,
          tokosBaru7Hari,
          totalToko: tokos.length,
          totalRevenue,
        })

        await sendWhatsApp({
          target: admin.nomorWA,
          message: digestMessage,
        })

        await new Promise((r) => setTimeout(r, 1000))
      }

      results.adminDigestSent = true
    }

    return NextResponse.json({ success: true, ...results })
  } catch (error) {
    console.error("Cron reminder error:", error)
    return NextResponse.json(
      { error: "Cron failed", detail: String(error) },
      { status: 500 }
    )
  }
}