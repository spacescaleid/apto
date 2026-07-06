import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { templateLaporanHarian } from "@/lib/wa/templates"

async function generateLaporan(tokoId: string) {
  const toko = await db.toko.findUnique({ where: { id: tokoId } })
  if (!toko?.waNumber) {
    return { success: false, error: "Nomor WA belum diatur" }
  }

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const todayEnd = new Date()
  todayEnd.setHours(23, 59, 59, 999)

  const transaksi = await db.transaksi.findMany({
    where: {
      tokoId,
      createdAt: { gte: todayStart, lte: todayEnd },
      status: { in: ["SELESAI", "HUTANG"] },
    },
    include: { items: true },
  })

  const totalPenjualan = transaksi
    .filter((t) => t.status === "SELESAI")
    .reduce((sum, t) => sum + t.total, 0)

  const estimasiProfit = transaksi
    .filter((t) => t.status === "SELESAI")
    .reduce((sum, t) => {
      return (
        sum +
        t.items.reduce((s, i) => {
          const modal = i.hargaModal || 0
          return s + (i.hargaSatuan - modal) * i.jumlah
        }, 0)
      )
    }, 0)

  const hutangBaru = transaksi
    .filter((t) => t.status === "HUTANG")
    .reduce((sum, t) => sum + t.total, 0)

  const produkMap = new Map<string, { nama: string; jumlah: number }>()
  transaksi.forEach((t) => {
    t.items.forEach((i) => {
      const existing = produkMap.get(i.produkId)
      if (existing) {
        existing.jumlah += i.jumlah
      } else {
        produkMap.set(i.produkId, { nama: i.namaProduk, jumlah: i.jumlah })
      }
    })
  })

  const produkTerlaris = Array.from(produkMap.values())
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 3)

  const produkList = await db.produk.findMany({
    where: { tokoId, aktif: true },
  })

  const stokHabis = produkList
    .filter((p) => p.stok <= 0)
    .map((p) => ({ nama: p.nama, satuan: p.satuan }))
    .slice(0, 5)

  const stokMenipis = produkList
    .filter((p) => p.stok > 0 && p.stok <= p.stokMinimal)
    .map((p) => ({ nama: p.nama, stok: p.stok, satuan: p.satuan }))
    .slice(0, 5)

  const message = templateLaporanHarian({
    namaToko: toko.nama,
    tanggal: new Date(),
    totalPenjualan,
    jumlahTransaksi: transaksi.length,
    estimasiProfit,
    hutangBaru,
    produkTerlaris,
    stokMenipis,
    stokHabis,
  })

  return await sendWhatsApp({
    target: toko.waNumber,
    message,
  })
}

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa kirim laporan" },
        { status: 403 }
      )
    }

    const result = await generateLaporan(session.tokoId)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Gagal kirim" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Laporan harian error:", error)
    return NextResponse.json({ error: "Gagal kirim" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const secret = request.headers.get("x-cron-secret")
    if (secret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const tokos = await db.toko.findMany({
      where: {
        waNotifAktif: true,
        waLaporanHarian: true,
        waNumber: { not: null },
        statusAktif: true,
      },
    })

    const results = []
    for (const toko of tokos) {
      const result = await generateLaporan(toko.id)
      results.push({ tokoId: toko.id, ...result })
      await new Promise((r) => setTimeout(r, 2000))
    }

    return NextResponse.json({
      success: true,
      total: tokos.length,
      results,
    })
  } catch (error) {
    console.error("Cron laporan error:", error)
    return NextResponse.json({ error: "Cron failed" }, { status: 500 })
  }
}