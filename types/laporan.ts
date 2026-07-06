export type PeriodeLaporan =
  | "hari-ini"
  | "kemarin"
  | "7-hari"
  | "30-hari"
  | "custom"

export interface StatLaporan {
  totalPenjualan: number
  jumlahTransaksi: number
  estimasiProfit: number
  hutangBaru: number
  produkTerjual: number
}

export interface ProdukTerlaris {
  produkId: string
  nama: string
  jumlahTerjual: number
  totalPenjualan: number
  persentase: number
}

export interface StokPerhatian {
  produkId: string
  nama: string
  stok: number
  stokMinimal: number
  status: "menipis" | "habis"
}

export interface RingkasanLaporan {
  periode: PeriodeLaporan
  tanggalMulai: Date
  tanggalSelesai: Date
  stat: StatLaporan
  produkTerlaris: ProdukTerlaris[]
  stokPerhatian: StokPerhatian[]
}
