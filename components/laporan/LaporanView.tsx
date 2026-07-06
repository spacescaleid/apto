"use client"

import { useState } from "react"
import {
  ShoppingCart,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react"
import { useLaporan, type Periode } from "@/hooks/useLaporan"
import { formatRupiah, formatNumber } from "@/lib/utils"
import { Skeleton } from "@/components/ui"
import { PeriodePicker } from "./PeriodePicker"
import { StatCard } from "./StatCard"
import { ProdukTerlaris } from "./ProdukTerlaris"
import { StokPerhatian } from "./StokPerhatian"
import { GrafikPenjualan } from "./GrafikPenjualan"
import { RugiLaba } from "./RugiLaba"
import { GrafikKategori } from "./GrafikKategori"

export function LaporanView() {
  const [periode, setPeriode] = useState<Periode>("hari-ini")
  const { data, isLoading } = useLaporan(periode)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 md:px-6 py-4 border-b border-pos-gray-200 bg-white shrink-0">
        <h1 className="text-xl font-bold text-pos-gray-900 mb-3">Laporan</h1>
        <PeriodePicker aktif={periode} onChange={setPeriode} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {isLoading || !data ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-48 w-full" />
          </>
        ) : (
          <>
            {/* Stat Grid */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                label="Penjualan"
                value={formatRupiah(data.stat.totalPenjualan)}
                icon={<ShoppingCart className="w-4 h-4" />}
                variant="primary"
                subtitle={data.stat.produkTerjual + " item terjual"}
              />

              <StatCard
                label="Transaksi"
                value={formatNumber(data.stat.jumlahTransaksi)}
                icon={<Receipt className="w-4 h-4" />}
                variant="neutral"
                subtitle="Total transaksi"
              />

              <StatCard
                label="Estimasi Profit"
                value={formatRupiah(data.stat.estimasiProfit)}
                icon={<TrendingUp className="w-4 h-4" />}
                variant="success"
                subtitle={`Margin ${data.stat.marginPercent.toFixed(1)}%`}
              />

              <StatCard
                label="Hutang Baru"
                value={formatRupiah(data.stat.hutangBaru)}
                icon={<Users className="w-4 h-4" />}
                variant="amber"
                subtitle="Belum dibayar"
              />
            </div>

            {/* Grafik Penjualan */}
            <GrafikPenjualan data={data.dataGrafik} periode={data.periode} />

            {/* Rugi Laba Detail */}
            <RugiLaba stat={data.stat} />

            {/* Grafik per Kategori */}
            <GrafikKategori data={data.dataKategori} />

            {/* Produk Terlaris */}
            <ProdukTerlaris data={data.produkTerlaris} />

            {/* Stok Perhatian */}
            <StokPerhatian data={data.stokPerhatian} />

            {/* Info periode */}
            <div className="text-center text-11 text-pos-gray-400 py-2">
              Data periode:{" "}
              {new Date(data.tanggalMulai).toLocaleDateString("id-ID")} -{" "}
              {new Date(data.tanggalSelesai).toLocaleDateString("id-ID")}
            </div>
          </>
        )}
      </div>
    </div>
  )
}