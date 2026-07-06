"use client"

import { cn, formatRupiah, getStatusStok } from "@/lib/utils"
import { Minus, Plus } from "lucide-react"

interface Props {
  nama: string
  harga: number
  stok: number
  stokMinimal: number
  satuan: string
  jumlahDiKeranjang: number
  onClick: () => void
  onIncrease?: () => void
  onDecrease?: () => void
  disabled?: boolean
}

export function ProdukCard({
  nama,
  harga,
  stok,
  stokMinimal,
  satuan,
  jumlahDiKeranjang,
  onClick,
  onIncrease,
  onDecrease,
  disabled,
}: Props) {
  const status = getStatusStok(stok, stokMinimal)
  const isHabis = stok <= 0
  const stokLabel = isHabis
    ? "Habis"
    : status === "menipis"
      ? `Sisa ${stok} ${satuan}`
      : `Stok: ${stok} ${satuan}`

  const isInCart = jumlahDiKeranjang > 0

  return (
    <div
      className={cn(
        "relative rounded-xl border bg-white p-3 min-h-[110px]",
        "transition-all duration-150",
        "flex flex-col",
        isInCart
          ? "border-pos-primary-800 border-2 bg-pos-primary-50"
          : "border-pos-gray-200",
        isHabis && "opacity-45"
      )}
    >
      {/* Badge jumlah di keranjang (untuk visual) */}
      {isInCart && !onIncrease && (
        <span
          className={cn(
            "absolute -top-2 -right-2 min-w-[24px] h-6 px-1.5",
            "bg-pos-primary-800 text-white rounded-full",
            "text-xs font-bold flex items-center justify-center",
            "shadow-sm animate-pop"
          )}
        >
          {jumlahDiKeranjang}
        </span>
      )}

      {/* Konten produk — clickable untuk tambah */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isHabis}
        className={cn(
          "flex-1 flex flex-col text-left no-select",
          "hover:opacity-80 active:scale-[0.97] transition-all",
          "disabled:cursor-not-allowed"
        )}
      >
        <p className="font-medium text-sm text-pos-gray-900 leading-tight line-clamp-2 mb-auto">
          {nama}
        </p>

        <div className="mt-2">
          <p className="text-pos-primary-800 font-bold text-base font-mono tabular-nums">
            {formatRupiah(harga)}
          </p>
          <p
            className={cn(
              "text-11 mt-1 font-medium",
              status === "habis"
                ? "text-pos-red-600"
                : status === "menipis"
                  ? "text-pos-amber-700"
                  : "text-pos-gray-500"
            )}
          >
            {stokLabel}
          </p>
        </div>
      </button>

      {/* Kontrol +/- (muncul saat sudah ada di keranjang) */}
      {isInCart && onIncrease && onDecrease && (
        <div className="mt-2 pt-2 border-t border-pos-primary-800/20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDecrease()
            }}
            disabled={disabled}
            className={cn(
              "w-9 h-9 rounded-lg bg-white",
              "hover:bg-pos-red-50 active:bg-pos-red-100",
              "text-pos-red-600 border border-pos-primary-200",
              "flex items-center justify-center transition-colors",
              "disabled:opacity-50"
            )}
            aria-label="Kurangi"
          >
            <Minus className="w-4 h-4" />
          </button>

          <span className="text-lg font-bold text-pos-primary-800 tabular-nums">
            {jumlahDiKeranjang}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onIncrease()
            }}
            disabled={disabled || jumlahDiKeranjang >= stok}
            className={cn(
              "w-9 h-9 rounded-lg bg-pos-primary-800",
              "hover:bg-pos-primary-700 active:bg-pos-primary-900",
              "text-white",
              "flex items-center justify-center transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            aria-label="Tambah"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}