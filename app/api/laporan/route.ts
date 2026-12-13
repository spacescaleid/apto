import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"

type Periode = "hari-ini" | "kemarin" | "7-hari" | "30-hari"

const TIMEZONE_OFFSET_MS = 7 * 60 * 60 * 1000 // WIB = UTC+7

// Convert UTC date ke local WIB date (untuk key grafik)
function toWibDateKey(date: Date): string {
  const wib = new Date(date.getTime() + TIMEZONE_OFFSET_MS)
  const year = wib.getUTCFullYear()
  const month = String(wib.getUTCMonth() + 1).padStart(2, "0")
  const day = String(wib.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// Bikin range tanggal berdasarkan WIB, return dalam UTC
function getPeriodeDate(periode: Periode): { start: Date; end: Date } {
  // Waktu sekarang di WIB
  const nowUtc = new Date()
  const wibNow = new Date(nowUtc.getTime() + TIMEZONE_OFFSET_MS)

  // Ambil tahun-bulan-tanggal WIB
  const wibYear = wibNow.getUTCFullYear()
  const wibMonth = wibNow.getUTCMonth()
  const wibDate = wibNow.getUTCDate()

  let startWib: Date
  let endWib: Date

  switch (periode) {
    case "hari-ini":
      startWib = new Date(Date.UTC(wibYear, wibMonth, wibDate, 0, 0, 0, 0))
      endWib = new Date(Date.UTC(wibYear, wibMonth, wibDate, 23, 59, 59, 999))
      break

    case "kemarin":
      startWib = new Date(Date.UTC(wibYear, wibMonth, wibDate - 1, 0, 0, 0, 0))
      endWib = new Date(
        Date.UTC(wibYear, wibMonth, wibDate - 1, 23, 59, 59, 999)
      )
      break

    case "7-hari":
      startWib = new Date(Date.UTC(wibYear, wibMonth, wibDate - 6, 0, 0, 0, 0))
      endWib = new Date(Date.UTC(wibYear, wibMonth, wibDate, 23, 59, 59, 999))
      break

    case "30-hari":
      startWib = new Date(
        Date.UTC(wibYear, wibMonth, wibDate - 29, 0, 0, 0, 0)
      )
      endWib = new Date(Date.UTC(wibYear, wibMonth, wibDate, 23, 59, 59, 999))
      break
  }

  // Convert WIB → UTC (kurangi 7 jam)
  const start = new Date(startWib.getTime() - TIMEZONE_OFFSET_MS)
  const end = new Date(endWib.getTime() - TIMEZONE_OFFSET_MS)

  return { start, end }
}

export async function GET(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa melihat laporan" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const periodeParam = searchParams.get("periode") || "hari-ini"
    const VALID_PERIODE: Periode[] = ["hari-ini", "kemarin", "7-hari", "30-hari"]
    const periode: Periode = VALID_PERIODE.includes(periodeParam as Periode)
      ? (periodeParam as Periode)
      : "hari-ini"

    const { start, end } = getPeriodeDate(periode)

    // Ambil semua transaksi dalam periode
    const transaksi = await db.transaksi.findMany({
      where: {
        tokoId: session.tokoId,
        createdAt: { gte: start, lte: end },
        status: { in: ["SELESAI", "HUTANG"] },
      },
      include: {
        items: {
          include: {
            produk: {
              include: { kategori: true },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    })

    // ============================================
    // STAT DASAR
    // ============================================
    const transaksiSelesai = transaksi.filter((t) => t.status === "SELESAI")

    const totalPenjualan = transaksiSelesai.reduce(
      (sum, t) => sum + t.total,
      0
    )

    const jumlahTransaksi = transaksi.length

    const produkTerjual = transaksi.reduce(
      (sum, t) => sum + t.items.reduce((s, i) => s + i.jumlah, 0),
      0
    )

    const totalHPP = transaksiSelesai.reduce((sum, t) => {
      return (
        sum +
        t.items.reduce((s, i) => {
          const modal = i.hargaModal || 0
          return s + modal * i.jumlah
        }, 0)
      )
    }, 0)

    const estimasiProfit = totalPenjualan - totalHPP

    const marginPercent =
      totalPenjualan > 0 ? (estimasiProfit / totalPenjualan) * 100 : 0

    const hutangBaru = transaksi
      .filter((t) => t.status === "HUTANG")
      .reduce((sum, t) => sum + t.total, 0)

    const rataRataTransaksi =
      transaksiSelesai.length > 0
        ? totalPenjualan / transaksiSelesai.length
        : 0

    // ============================================
    // PRODUK TERLARIS
    // ============================================
    const produkMap = new Map<
      string,
      { nama: string; jumlah: number; total: number; profit: number }
    >()

    transaksi.forEach((t) => {
      t.items.forEach((i) => {
        const existing = produkMap.get(i.produkId)
        const profitItem = (i.hargaSatuan - (i.hargaModal || 0)) * i.jumlah

        if (existing) {
          existing.jumlah += i.jumlah
          existing.total += i.subtotal
          existing.profit += profitItem
        } else {
          produkMap.set(i.produkId, {
            nama: i.namaProduk,
            jumlah: i.jumlah,
            total: i.subtotal,
            profit: profitItem,
          })
        }
      })
    })

    const produkTerlarisArray = Array.from(produkMap.entries())
      .map(([id, data]) => ({ produkId: id, ...data }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 5)

    const maxJumlah = produkTerlarisArray[0]?.jumlah || 1
    const produkTerlaris = produkTerlarisArray.map((p) => ({
      ...p,
      persentase: Math.round((p.jumlah / maxJumlah) * 100),
    }))

    // ============================================
    // DATA GRAFIK PENJUALAN (per hari WIB)
    // ============================================
    const grafikMap = new Map<
      string,
      { tanggal: string; penjualan: number; profit: number; transaksi: number }
    >()

    // Init semua tanggal dalam range (pakai WIB key)
    // Iterasi dari start ke end dengan interval 1 hari
    const oneDayMs = 24 * 60 * 60 * 1000
    let cursor = start.getTime()
    while (cursor <= end.getTime()) {
      const key = toWibDateKey(new Date(cursor))
      if (!grafikMap.has(key)) {
        grafikMap.set(key, {
          tanggal: key,
          penjualan: 0,
          profit: 0,
          transaksi: 0,
        })
      }
      cursor += oneDayMs
    }

    // Isi dengan data transaksi (pakai WIB key)
    transaksiSelesai.forEach((t) => {
      const key = toWibDateKey(new Date(t.createdAt))
      const existing = grafikMap.get(key)

      if (existing) {
        existing.penjualan += t.total

        const hpp = t.items.reduce(
          (s, i) => s + (i.hargaModal || 0) * i.jumlah,
          0
        )
        existing.profit += t.total - hpp
        existing.transaksi += 1
      }
    })

    // Sort by tanggal
    const dataGrafik = Array.from(grafikMap.values()).sort((a, b) =>
      a.tanggal.localeCompare(b.tanggal)
    )

    // ============================================
    // GRAFIK PER KATEGORI
    // ============================================
    const kategoriMap = new Map<
      string,
      { nama: string; total: number; jumlah: number }
    >()

    transaksi.forEach((t) => {
      t.items.forEach((i) => {
        const kategoriNama = i.produk?.kategori?.nama || "Tanpa Kategori"
        const existing = kategoriMap.get(kategoriNama)

        if (existing) {
          existing.total += i.subtotal
          existing.jumlah += i.jumlah
        } else {
          kategoriMap.set(kategoriNama, {
            nama: kategoriNama,
            total: i.subtotal,
            jumlah: i.jumlah,
          })
        }
      })
    })

    const dataKategori = Array.from(kategoriMap.values()).sort(
      (a, b) => b.total - a.total
    )

    // ============================================
    // STOK PERHATIAN
    // ============================================
    const semuaProduk = await db.produk.findMany({
      where: { tokoId: session.tokoId, aktif: true },
    })

    const stokPerhatian = semuaProduk
      .filter((p) => p.stok <= p.stokMinimal)
      .map((p) => ({
        produkId: p.id,
        nama: p.nama,
        stok: p.stok,
        stokMinimal: p.stokMinimal,
        satuan: p.satuan,
        status: (p.stok <= 0 ? "habis" : "menipis") as "habis" | "menipis",
      }))
      .sort((a, b) => a.stok - b.stok)

    return NextResponse.json({
      periode,
      tanggalMulai: start.toISOString(),
      tanggalSelesai: end.toISOString(),
      stat: {
        totalPenjualan,
        totalHPP,
        estimasiProfit,
        marginPercent,
        jumlahTransaksi,
        hutangBaru,
        produkTerjual,
        rataRataTransaksi,
      },
      produkTerlaris,
      stokPerhatian,
      dataGrafik,
      dataKategori,
    })
  } catch (error) {
    console.error("GET laporan error:", error)
    return NextResponse.json(
      { error: "Gagal mengambil laporan" },
      { status: 500 }
    )
  }
}