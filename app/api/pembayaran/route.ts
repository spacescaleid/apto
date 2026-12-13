import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { z } from "zod"
import { writeFile } from "fs/promises"
import { join } from "path"

const submitSchema = z.object({
  bankTujuan: z.string().min(1),
  jumlahTransfer: z.number().int().positive(),
  tanggalTransfer: z.string(),
  namaPengirim: z.string().min(1),
  catatanKlien: z.string().optional(),
  buktiTransferBase64: z.string().optional(), // base64 image
})

// GET — Riwayat pembayaran toko
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pembayaran = await db.pembayaranLangganan.findMany({
      where: { tokoId: session.tokoId },
      orderBy: { createdAt: "desc" },
      take: 20,
    })

    return NextResponse.json({ pembayaran })
  } catch (error) {
    console.error("GET pembayaran error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

// POST — Submit bukti pembayaran
export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa submit pembayaran" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = submitSchema.parse(body)

    // Cek pending request yang belum diproses
    const pendingExisting = await db.pembayaranLangganan.findFirst({
      where: {
        tokoId: session.tokoId,
        status: "PENDING_REVIEW",
      },
    })

    if (pendingExisting) {
      return NextResponse.json(
        {
          error:
            "Sudah ada pembayaran yang menunggu verifikasi. Tunggu admin approve dulu.",
        },
        { status: 400 }
      )
    }

    // Upload bukti kalau ada
    let buktiUrl: string | null = null
    if (data.buktiTransferBase64) {
      try {
        // Extract base64 data
        const matches = data.buktiTransferBase64.match(
          /^data:image\/(png|jpg|jpeg|webp);base64,(.+)$/
        )
        if (!matches) {
          return NextResponse.json(
            { error: "Format gambar tidak valid" },
            { status: 400 }
          )
        }

        const ext = matches[1]
        const base64Data = matches[2]
        const buffer = Buffer.from(base64Data, "base64")

        // Cek ukuran maksimal 5MB
        if (buffer.length > 5 * 1024 * 1024) {
          return NextResponse.json(
            { error: "Ukuran gambar maksimal 5MB" },
            { status: 400 }
          )
        }

        const filename = `bukti_${session.tokoId}_${Date.now()}.${ext}`
        const filepath = join(process.cwd(), "public", "uploads", "bukti", filename)
        await writeFile(filepath, buffer)

        buktiUrl = `/uploads/bukti/${filename}`
      } catch (err) {
        console.error("Upload bukti error:", err)
        return NextResponse.json(
          { error: "Gagal upload bukti" },
          { status: 500 }
        )
      }
    }

    // Buat record pembayaran
    const now = new Date()
    const periode = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${Date.now()}`

    const pembayaran = await db.pembayaranLangganan.create({
      data: {
        tokoId: session.tokoId,
        jumlah: 50000,
        periode,
        status: "PENDING_REVIEW",
        bankTujuan: data.bankTujuan,
        jumlahTransfer: data.jumlahTransfer,
        tanggalTransfer: new Date(data.tanggalTransfer),
        namaPengirim: data.namaPengirim.trim(),
        catatanKlien: data.catatanKlien?.trim() || null,
        buktiTransfer: buktiUrl,
      },
    })

    // Notif WhatsApp ke semua admin aktif
    const admins = await db.admin.findMany({
      where: { aktif: true },
    })

    const toko = await db.toko.findUnique({
      where: { id: session.tokoId },
    })

    const formatRupiah = (n: number) =>
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(n)

    const notifMessage =
      `💰 *PEMBAYARAN BARU*\n\n` +
      `Toko: *${toko?.nama}*\n` +
      `Telepon: ${toko?.telepon || "—"}\n\n` +
      `Bank: ${data.bankTujuan}\n` +
      `Jumlah: ${formatRupiah(data.jumlahTransfer)}\n` +
      `Pengirim: ${data.namaPengirim}\n` +
      `Tanggal: ${new Date(data.tanggalTransfer).toLocaleDateString("id-ID")}\n\n` +
      (data.catatanKlien ? `Catatan: ${data.catatanKlien}\n\n` : "") +
      `Silakan verifikasi di admin panel.\n\n` +
      `_Dikirim otomatis oleh Apto_`

    // Kirim ke admin (async, tidak block response)
    for (const admin of admins) {
      if (!admin.nomorWA) continue
      sendWhatsApp({
        target: admin.nomorWA,
        message: notifMessage,
      }).catch((err) => console.error("Notif admin error:", err))
    }

    return NextResponse.json({
      success: true,
      pembayaran: {
        id: pembayaran.id,
        status: pembayaran.status,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("POST pembayaran error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}