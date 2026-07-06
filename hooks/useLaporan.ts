"use client"

import { useQuery } from "@tanstack/react-query"

export type Periode = "hari-ini" | "kemarin" | "7-hari" | "30-hari"

export interface LaporanData {
  periode: Periode
  tanggalMulai: string
  tanggalSelesai: string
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
  stokPerhatian: Array<{
    produkId: string
    nama: string
    stok: number
    stokMinimal: number
    satuan: string
    status: "menipis" | "habis"
  }>
  dataGrafik: Array<{
    tanggal: string
    penjualan: number
    profit: number
    transaksi: number
  }>
  dataKategori: Array<{
    nama: string
    total: number
    jumlah: number
  }>
}

export function useLaporan(periode: Periode) {
  return useQuery<LaporanData>({
    queryKey: ["laporan", periode],
    queryFn: async () => {
      const res = await fetch("/api/laporan?periode=" + periode)
      if (!res.ok) throw new Error("Gagal ambil laporan")
      return res.json()
    },
    staleTime: 30 * 1000,
  })
}