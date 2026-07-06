"use client"

import { formatRupiah } from "@/lib/utils"
import { TrendingUp } from "lucide-react"
import type { LaporanData } from "@/hooks/useLaporan"

interface Props {
  data: LaporanData["produkTerlaris"]
}

export function ProdukTerlaris({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-pos-gray-200 p-6">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-pos-gray-500" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Produk Terlaris
          </h2>
        </div>
        <p className="text-sm text-pos-gray-500 text-center py-6">
          Belum ada penjualan di periode ini
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-4">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-pos-primary-800" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Produk Terlaris
        </h2>
      </div>

      <div className="space-y-3">
        {data.map((p, i) => (
          <div key={p.produkId}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="w-5 h-5 rounded-full bg-pos-primary-100 text-pos-primary-800 text-11 font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p className="text-sm font-medium text-pos-gray-900 truncate">
                  {p.nama}
                </p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-xs text-pos-gray-500">
                  {p.jumlah}x
                </p>
                <p className="text-13 font-semibold font-mono text-pos-gray-900">
                  {formatRupiah(p.total)}
                </p>
              </div>
            </div>

            <div className="h-1.5 bg-pos-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-pos-primary-800 rounded-full transition-all duration-500"
                style={{ width: p.persentase + "%" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}