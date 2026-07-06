"use client"

import { AlertTriangle, PackageX } from "lucide-react"
import { Badge } from "@/components/ui"
import type { LaporanData } from "@/hooks/useLaporan"
import Link from "next/link"

interface Props {
  data: LaporanData["stokPerhatian"]
}

export function StokPerhatian({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-pos-gray-200 p-6">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-pos-gray-500" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Stok Perlu Perhatian
          </h2>
        </div>
        <p className="text-sm text-pos-green-700 text-center py-4">
          ✓ Semua stok aman
        </p>
      </div>
    )
  }

  const habis = data.filter((p) => p.status === "habis")
  const menipis = data.filter((p) => p.status === "menipis")

  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-pos-amber-700" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Stok Perlu Perhatian
          </h2>
        </div>
        <Link
          href="/stok"
          className="text-11 text-pos-primary-800 hover:underline font-medium"
        >
          Lihat Stok
        </Link>
      </div>

      <div className="space-y-2">
        {habis.length > 0 && (
          <div>
            <p className="text-11 font-medium text-pos-red-700 uppercase tracking-wider mb-1.5">
              Habis ({habis.length})
            </p>
            {habis.map((p) => (
              <div
                key={p.produkId}
                className="flex items-center justify-between py-2 border-b border-pos-gray-100 last:border-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <PackageX className="w-3.5 h-3.5 text-pos-red-600 shrink-0" />
                  <p className="text-sm text-pos-gray-900 truncate">
                    {p.nama}
                  </p>
                </div>
                <Badge variant="habis">0 {p.satuan}</Badge>
              </div>
            ))}
          </div>
        )}

        {menipis.length > 0 && (
          <div className={habis.length > 0 ? "pt-3" : ""}>
            <p className="text-11 font-medium text-pos-amber-700 uppercase tracking-wider mb-1.5">
              Menipis ({menipis.length})
            </p>
            {menipis.map((p) => (
              <div
                key={p.produkId}
                className="flex items-center justify-between py-2 border-b border-pos-gray-100 last:border-0"
              >
                <p className="text-sm text-pos-gray-900 truncate flex-1 min-w-0">
                  {p.nama}
                </p>
                <Badge variant="menipis">
                  {p.stok} {p.satuan}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}