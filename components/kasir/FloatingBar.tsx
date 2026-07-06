"use client"

import { useKasirStore } from "@/store/kasirStore"
import { formatRupiah } from "@/lib/utils"
import { ShoppingCart, ChevronRight } from "lucide-react"

interface Props {
  onClick: () => void
}

export function FloatingBar({ onClick }: Props) {
  const { items, getTotal, getJumlahItem } = useKasirStore()

  if (items.length === 0) return null

  return (
    <button
      onClick={onClick}
      className="lg:hidden fixed left-3 right-3 z-30 bg-pos-primary-800 hover:bg-pos-primary-700 active:bg-pos-primary-900 text-white rounded-2xl shadow-lg animate-slide-up"
      style={{
        bottom: "calc(64px + env(safe-area-inset-bottom) + 12px)",
      }}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 bg-white text-pos-primary-800 rounded-full text-11 font-bold flex items-center justify-center">
              {getJumlahItem()}
            </span>
          </div>
          <span className="text-sm font-semibold tabular-nums font-mono">
            {formatRupiah(getTotal())}
          </span>
        </div>

        <div className="flex items-center gap-1 text-sm font-medium">
          Lihat Keranjang
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </button>
  )
}