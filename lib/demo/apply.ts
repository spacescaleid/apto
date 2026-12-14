import type {
  DemoKategori,
  DemoOverlay,
  DemoPelanggan,
  DemoProduk,
  DemoTransaksi,
  DemoUser,
} from "./types"

function patchList<T extends { id: string }>(
  base: T[],
  patch: { updated: Record<string, Partial<T>>; created: T[]; deleted: string[] }
): T[] {
  const deleted = new Set(patch.deleted)

  const result = base
    .filter((item) => !deleted.has(item.id))
    .map((item) =>
      patch.updated[item.id] ? { ...item, ...patch.updated[item.id] } : item
    )

  for (const item of patch.created) {
    if (deleted.has(item.id)) continue
    const delta = patch.updated[item.id]
    const index = result.findIndex((r) => r.id === item.id)
    if (index >= 0) {
      result[index] = { ...result[index], ...delta }
    } else {
      result.push(delta ? { ...item, ...delta } : item)
    }
  }

  return result
}

export function applyKategoriOverlay(
  base: DemoKategori[],
  overlay: DemoOverlay
): DemoKategori[] {
  return patchList(base, overlay.kategori)
}

// Nama kategori untuk produk yang diubah/dibuat pengunjung demo. Kategori asli
// dari server tidak tersedia di overlay, jadi hanya kategori buatan pengunjung
// yang bisa ditimpa; sisanya tetap memakai nama dari payload server.
export function applyProdukOverlay(
  base: DemoProduk[],
  overlay: DemoOverlay
): DemoProduk[] {
  const list = patchList(base, overlay.produk)
  const kategoriDemo = applyKategoriOverlay([], overlay)
  const kategoriMap = new Map(kategoriDemo.map((k) => [k.id, k.nama]))

  return list.map((p) => {
    const delta = overlay.stokDelta[p.id]
    const denganStok =
      delta && !("stok" in (overlay.produk.updated[p.id] ?? {}))
        ? { ...p, stok: Math.max(0, p.stok + delta) }
        : p

    if (!denganStok.kategoriId) return { ...denganStok, kategori: null }
    const namaDemo = kategoriMap.get(denganStok.kategoriId)
    if (namaDemo) {
      return {
        ...denganStok,
        kategori: { id: denganStok.kategoriId, nama: namaDemo },
      }
    }
    return denganStok
  })
}

export function applyPelangganOverlay(
  base: DemoPelanggan[],
  overlay: DemoOverlay
): DemoPelanggan[] {
  return patchList(base, overlay.pelanggan)
}

export function applyUserOverlay(
  base: DemoUser[],
  overlay: DemoOverlay
): DemoUser[] {
  return patchList(base, overlay.users)
}

export function applyTokoOverlay<T extends Record<string, unknown>>(
  base: T,
  overlay: DemoOverlay
): T {
  return overlay.toko ? ({ ...base, ...overlay.toko } as T) : base
}

export function applyWaOverlay<T extends Record<string, unknown>>(
  base: T,
  overlay: DemoOverlay
): T {
  return overlay.wa ? ({ ...base, ...overlay.wa } as T) : base
}

// Hutang pelanggan detail: kurangi sisa sesuai pembayaran yang dicatat
// pengunjung demo, lalu ubah status jadi LUNAS bila habis.
export function applyHutangOverlay<
  T extends {
    id: string
    jumlah: number
    dibayar: number
    sisa: number
    status: "BELUM_LUNAS" | "LUNAS"
    pembayaran: Array<Record<string, unknown>>
  },
>(hutangList: T[], overlay: DemoOverlay): T[] {
  return hutangList.map((h) => {
    const tambahan = overlay.bayarHutang[h.id]
    if (!tambahan) return h

    const dibayar = h.dibayar + tambahan
    const sisa = Math.max(0, h.jumlah - dibayar)
    const status = sisa === 0 ? "LUNAS" : "BELUM_LUNAS"

    return {
      ...h,
      dibayar,
      sisa,
      status,
      pembayaran: [
        {
          id: `demo-bayar-${h.id}`,
          jumlah: tambahan,
          catatan: "Pembayaran demo",
          createdAt: new Date().toISOString(),
        },
        ...h.pembayaran,
      ],
    } as T
  })
}

interface LaporanShape {
  stat: {
    totalPenjualan: number
    totalHPP: number
    estimasiProfit: number
    marginPercent: number
    jumlahTransaksi: number
    hutangBaru: number
    produkTerjual: number
    rataRataTransaksi: number
  }
  produkTerlaris: Array<{
    produkId: string
    nama: string
    jumlah: number
    total: number
    profit: number
    persentase: number
  }>
  stokPerhatian: unknown[]
  dataGrafik: Array<{
    tanggal: string
    penjualan: number
    profit: number
    transaksi: number
  }>
  dataKategori: Array<{ nama: string; total: number; jumlah: number }>
  [key: string]: unknown
}

function tanggalLokalKey(iso: string): string {
  const d = new Date(iso)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// Tambahkan transaksi overlay ke laporan. Penghitungan aditif: angka dari
// server tetap, lalu ditambah kontribusi transaksi yang dibuat pengunjung.
// produkKategori memetakan produkId -> nama kategori, dipakai untuk
// memperbarui dataKategori tanpa perlu schema tambahan.
export function mergeLaporan(
  base: LaporanShape,
  overlay: DemoOverlay,
  produkKategori: Record<string, string | null>
): LaporanShape {
  const { start, end } = rentangPeriode(base)
  const transaksi = overlay.transaksi.filter((t) => {
    const waktu = new Date(t.createdAt).getTime()
    return t.status !== "DIBATALKAN" && waktu >= start && waktu <= end
  })

  if (transaksi.length === 0) return base

  const stat = { ...base.stat }
  const dataGrafik = base.dataGrafik.map((g) => ({ ...g }))
  const dataKategori = base.dataKategori.map((k) => ({ ...k }))
  const produkTerlaris = base.produkTerlaris.map((p) => ({ ...p }))

  let totalPenjualan = 0
  let totalHPP = 0
  let jumlahTransaksi = 0
  let produkTerjual = 0
  let hutangBaru = 0

  for (const t of transaksi) {
    totalPenjualan += t.total
    jumlahTransaksi += 1
    if (t.status === "HUTANG") hutangBaru += t.total

    for (const item of t.items) {
      totalHPP += (item.hargaModal ?? 0) * item.jumlah
      produkTerjual += item.jumlah

      const key = tanggalLokalKey(t.createdAt)
      const grafik = dataGrafik.find((g) => g.tanggal === key)
      const profitItem =
        (item.hargaSatuan - (item.hargaModal ?? 0)) * item.jumlah

      if (grafik) {
        grafik.penjualan += item.subtotal
        grafik.profit += profitItem
      }

      const namaKategori = produkKategori[item.produkId] ?? null
      if (namaKategori) {
        const row = dataKategori.find((k) => k.nama === namaKategori)
        if (row) {
          row.total += item.subtotal
          row.jumlah += item.jumlah
        } else {
          dataKategori.push({
            nama: namaKategori,
            total: item.subtotal,
            jumlah: item.jumlah,
          })
        }
      }

      const existing = produkTerlaris.find((p) => p.produkId === item.produkId)
      if (existing) {
        existing.jumlah += item.jumlah
        existing.total += item.subtotal
        existing.profit += profitItem
      } else {
        produkTerlaris.push({
          produkId: item.produkId,
          nama: item.namaProduk,
          jumlah: item.jumlah,
          total: item.subtotal,
          profit: profitItem,
          persentase: 0,
        })
      }
    }
  }

  // Transaksi per tanggal dihitung dari overlay, lalu ditambahkan ke grafik.
  const perTanggal = new Map<string, number>()
  for (const t of transaksi) {
    const key = tanggalLokalKey(t.createdAt)
    perTanggal.set(key, (perTanggal.get(key) ?? 0) + 1)
  }
  for (const g of dataGrafik) {
    const extra = perTanggal.get(g.tanggal)
    if (extra) g.transaksi += extra
  }

  stat.totalPenjualan = base.stat.totalPenjualan + totalPenjualan
  stat.totalHPP = base.stat.totalHPP + totalHPP
  stat.estimasiProfit = stat.totalPenjualan - stat.totalHPP
  stat.marginPercent =
    stat.totalPenjualan > 0
      ? Math.round((stat.estimasiProfit / stat.totalPenjualan) * 1000) / 10
      : 0
  stat.jumlahTransaksi = base.stat.jumlahTransaksi + jumlahTransaksi
  stat.hutangBaru = base.stat.hutangBaru + hutangBaru
  stat.produkTerjual = base.stat.produkTerjual + produkTerjual
  stat.rataRataTransaksi =
    stat.jumlahTransaksi > 0
      ? Math.round(stat.totalPenjualan / stat.jumlahTransaksi)
      : 0

  const totalSemua = produkTerlaris.reduce((s, p) => s + p.total, 0)
  for (const p of produkTerlaris) {
    p.persentase =
      totalSemua > 0 ? Math.round((p.total / totalSemua) * 1000) / 10 : 0
  }

  return {
    ...base,
    stat,
    produkTerlaris: produkTerlaris.sort((a, b) => b.jumlah - a.jumlah),
    dataGrafik,
    dataKategori: dataKategori.sort((a, b) => b.total - a.total),
  }
}

function rentangPeriode(base: LaporanShape): { start: number; end: number } {
  const start = new Date(String(base.tanggalMulai ?? 0)).getTime()
  const end = new Date(String(base.tanggalSelesai ?? 0)).getTime()

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { start: 0, end: Date.now() }
  }
  return { start, end }
}

export function buatNomorStrukDemo(seq: number, tanggal: Date): string {
  const year = tanggal.getFullYear()
  const month = String(tanggal.getMonth() + 1).padStart(2, "0")
  const day = String(tanggal.getDate()).padStart(2, "0")
  return `DEMO-${year}${month}${day}-${String(seq).padStart(3, "0")}`
}

export function transaksiDemoBaru(
  body: {
    items: Array<{
      produkId: string
      namaProduk: string
      hargaSatuan: number
      hargaModal: number | null
      jumlah: number
      subtotal: number
    }>
    subtotal: number
    diskon: number
    total: number
    metodeBayar: "TUNAI" | "QRIS" | "TRANSFER"
    dibayar: number
    kembalian: number
    pelangganId?: string
    sebagaiHutang?: boolean
  },
  overlay: DemoOverlay
): DemoTransaksi {
  const sekarang = new Date()
  const seq = overlay.transaksi.length + 1

  return {
    id: `demo-trx-${sekarang.getTime()}-${seq}`,
    nomorStruk: buatNomorStrukDemo(seq, sekarang),
    subtotal: body.subtotal,
    diskon: body.diskon,
    total: body.total,
    metodeBayar: body.metodeBayar,
    dibayar: body.sebagaiHutang ? 0 : body.dibayar,
    kembalian: body.sebagaiHutang ? 0 : body.kembalian,
    status: body.sebagaiHutang ? "HUTANG" : "SELESAI",
    pelangganId: body.pelangganId ?? null,
    createdAt: sekarang.toISOString(),
    items: body.items,
  }
}
