import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"
import { generateKodeUnik } from "@/lib/kode"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { z } from "zod"

const actionSchema = z.object({
  action: z.enum(["approve", "reject"]),
  durasi: z.number().int().positive().optional(),
  rejectReason: z.string().optional(),
})

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = actionSchema.parse(body)

    const pembayaran = await db.pembayaranLangganan.findUnique({
      where: { id },
      include: { toko: true },
    })

    if (!pembayaran) {
      return NextResponse.json(
        { error: "Pembayaran tidak ditemukan" },
        { status: 404 }
      )
    }

    if (pembayaran.status !== "PENDING_REVIEW") {
      return NextResponse.json(
        { error: "Pembayaran sudah diproses sebelumnya" },
        { status: 400 }
      )
    }

    const now = new Date()

    if (data.action === "approve") {
      const durasi = data.durasi || 30
      const kode = await generateKodeUnik()
      const kodeExpired = new Date(now.getTime() + 24 * 60 * 60 * 1000)

      const updated = await db.pembayaranLangganan.update({
        where: { id },
        data: {
          status: "DIKONFIRMASI",
          kode,
          kodeExpired,
          approvedBy: session.adminId,
          approvedAt: now,
          catatan: `Durasi: ${durasi} hari`,
        },
      })

      // Kirim kode ke WA klien
      if (pembayaran.toko.telepon) {
        const message =
          `✅ *PEMBAYARAN DIKONFIRMASI*\n\n` +
          `Halo ${pembayaran.toko.nama},\n\n` +
          `Pembayaran Rp 50.000 sudah kami terima.\n\n` +
          `🔑 *Kode Aktivasi:*\n\n` +
          `*${kode}*\n\n` +
          `Cara pakai:\n` +
          `1. Buka Apto\n` +
          `2. Login → Pengaturan\n` +
          `3. Klik "Aktivasi Kode"\n` +
          `4. Masukkan kode di atas\n\n` +
          `⏰ Kode berlaku 24 jam.\n` +
          `📅 Setelah aktivasi, Apto aktif ${durasi} hari.\n\n` +
          `Terima kasih!\n\n` +
          `_Dikirim otomatis oleh Apto_`

        await sendWhatsApp({
          target: pembayaran.toko.telepon,
          message,
        })
      }

      return NextResponse.json({
        success: true,
        kode: updated.kode,
      })
    } else {
      // Reject
      const updated = await db.pembayaranLangganan.update({
        where: { id },
        data: {
          status: "DITOLAK",
          rejectedBy: session.adminId,
          rejectedAt: now,
          rejectReason: data.rejectReason || "Bukti pembayaran tidak valid",
        },
      })

      // Kirim notif ke klien
      if (pembayaran.toko.telepon) {
        const message =
          `❌ *PEMBAYARAN DITOLAK*\n\n` +
          `Halo ${pembayaran.toko.nama},\n\n` +
          `Pembayaran yang kamu submit ditolak dengan alasan:\n\n` +
          `_"${updated.rejectReason}"_\n\n` +
          `Silakan cek kembali dan submit ulang bukti pembayaran yang benar.\n\n` +
          `Atau hubungi admin untuk bantuan.\n\n` +
          `_Dikirim otomatis oleh Apto_`

        await sendWhatsApp({
          target: pembayaran.toko.telepon,
          message,
        })
      }

      return NextResponse.json({ success: true })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Process pembayaran error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}