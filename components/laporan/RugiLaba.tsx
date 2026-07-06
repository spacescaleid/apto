"use client"

import { formatRupiah } from "@/lib/utils"
import { DollarSign, TrendingDown, TrendingUp, Percent } from "lucide-react"
import type { LaporanData } from "@/hooks/useLaporan"

interface Props {
  stat: LaporanData["stat"]
}

export function RugiLaba({ stat }: Props) {
  const isProfit = stat.estimasiProfit > 0
  const isLoss = stat.estimasiProfit < 0

  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-4">
      <div className="flex items-center gap-2 mb-4">
        <DollarSign className="w-4 h-4 text-pos-primary-800" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Analisis Rugi Laba
        </h2>
      </div>

      {/* Perhitungan */}
      <div className="space-y-3">
        {/* Penjualan Kotor */}
        <div className="flex items-center justify-between py-2 border-b border-pos-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-pos-primary-50 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-pos-primary-800" />
            </div>
            <div>
              <p className="text-sm font-medium text-pos-gray-900">
                Total Penjualan
              </p>
              <p className="text-11 text-pos-gray-500">
                Semua transaksi selesai
              </p>
            </div>
          </div>
          <p className="text-base font-bold text-pos-gray-900 tabular-nums font-mono">
            {formatRupiah(stat.totalPenjualan)}
          </p>
        </div>

        {/* HPP (Cost of Goods Sold) */}
        <div className="flex items-center justify-between py-2 border-b border-pos-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-pos-red-50 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-pos-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-pos-gray-900">
                Harga Pokok Penjualan (HPP)
              </p>
              <p className="text-11 text-pos-gray-500">
                Modal barang yang terjual
              </p>
            </div>
          </div>
          <p className="text-base font-bold text-pos-red-600 tabular-nums font-mono">
            − {formatRupiah(stat.totalHPP)}
          </p>
        </div>

        {/* Laba Kotor */}
        <div
          className={`flex items-center justify-between py-3 px-3 rounded-xl ${
            isProfit
              ? "bg-pos-green-50 border border-pos-green-200"
              : isLoss
                ? "bg-pos-red-50 border border-pos-red-200"
                : "bg-pos-gray-50 border border-pos-gray-200"
          }`}
        >
          <div>
            <p className="text-sm font-bold text-pos-gray-900">
              {isProfit ? "Laba Kotor" : isLoss ? "Rugi Kotor" : "Impas"}
            </p>
            <p className="text-11 text-pos-gray-600">Penjualan − HPP</p>
          </div>
          <p
            className={`text-xl font-bold tabular-nums font-mono ${
              isProfit
                ? "text-pos-green-700"
                : isLoss
                  ? "text-pos-red-600"
                  : "text-pos-gray-700"
            }`}
          >
            {formatRupiah(stat.estimasiProfit)}
          </p>
        </div>

        {/* Margin */}
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-pos-amber-50 flex items-center justify-center">
              <Percent className="w-4 h-4 text-pos-amber-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-pos-gray-900">
                Margin Profit
              </p>
              <p className="text-11 text-pos-gray-500">
                Persentase keuntungan
              </p>
            </div>
          </div>
          <p
            className={`text-lg font-bold tabular-nums font-mono ${
              stat.marginPercent >= 20
                ? "text-pos-green-700"
                : stat.marginPercent >= 10
                  ? "text-pos-amber-700"
                  : "text-pos-red-600"
            }`}
          >
            {stat.marginPercent.toFixed(1)}%
          </p>
        </div>

        {/* Rata-rata */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-pos-gray-100">
          <div className="p-3 bg-pos-gray-50 rounded-lg">
            <p className="text-11 text-pos-gray-500 mb-0.5">
              Rata-rata per Transaksi
            </p>
            <p className="text-sm font-bold text-pos-gray-900 font-mono">
              {formatRupiah(stat.rataRataTransaksi)}
            </p>
          </div>
          <div className="p-3 bg-pos-gray-50 rounded-lg">
            <p className="text-11 text-pos-gray-500 mb-0.5">Produk Terjual</p>
            <p className="text-sm font-bold text-pos-gray-900">
              {stat.produkTerjual} pcs
            </p>
          </div>
        </div>
      </div>

      {/* Info Tambahan */}
      {stat.marginPercent > 0 && (
        <div
          className={`mt-4 p-3 rounded-xl text-xs ${
            stat.marginPercent >= 20
              ? "bg-pos-green-50 text-pos-green-800"
              : stat.marginPercent >= 10
                ? "bg-pos-amber-50 text-pos-amber-800"
                : "bg-pos-red-50 text-pos-red-800"
          }`}
        >
          {stat.marginPercent >= 20 && (
            <p>
              🎉 Margin profit sehat! Bisnis kamu menghasilkan{" "}
              <strong>{stat.marginPercent.toFixed(1)}%</strong> keuntungan.
            </p>
          )}
          {stat.marginPercent >= 10 && stat.marginPercent < 20 && (
            <p>
              ⚠️ Margin cukup, tapi masih bisa ditingkatkan. Coba naikin harga
              produk margin tinggi atau kurangi diskon.
            </p>
          )}
          {stat.marginPercent < 10 && stat.marginPercent > 0 && (
            <p>
              🚨 Margin rendah. Cek harga modal, kurangi biaya, atau tingkatkan
              harga jual.
            </p>
          )}
        </div>
      )}

      {stat.hutangBaru > 0 && (
        <div className="mt-3 p-3 bg-pos-amber-50 border border-pos-amber-200 rounded-xl">
          <p className="text-xs text-pos-amber-800">
            📝 <strong>Catatan:</strong> Ada hutang baru{" "}
            {formatRupiah(stat.hutangBaru)} yang belum masuk perhitungan
            profit. Uang ini masih di tangan pelanggan.
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-3 pt-3 border-t border-pos-gray-100">
        <p className="text-11 text-pos-gray-500 leading-relaxed">
          💡 Perhitungan ini <strong>belum</strong> termasuk: biaya listrik,
          gaji karyawan, sewa tempat, biaya operasional lainnya.
        </p>
      </div>
    </div>
  )
}