"use client"

import { Badge } from "@/components/ui"
import { cn, formatRupiah, getStatusStok } from "@/lib/utils"
import type { Produk } from "@/types"
import { Pencil, PackagePlus } from "lucide-react"

interface Props {
  produk: Produk
  onEdit: () => void
  onStokMasuk: () => void
  isOwner: boolean
}

export function ProdukListItem({
  produk,
  onEdit,
  onStokMasuk,
  isOwner,
}: Props) {
  const status = getStatusStok(produk.stok, produk.stokMinimal)

  const statusBadge = {
    aman: { variant: "aman" as const, label: "Aman" },
    menipis: { variant: "menipis" as const, label: "Menipis" },
    habis: { variant: "habis" as const, label: "Habis" },
  }[status]

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-4 bg-white",
        "border-b border-pos-gray-100 last:border-0",
        "hover:bg-pos-gray-50 transition-colors"
      )}
    >
      {/* Info produk */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <p className="font-medium text-sm text-pos-gray-900 leading-tight truncate">
            {produk.nama}
          </p>
          <Badge variant={statusBadge.variant} className="shrink-0">
            {statusBadge.label}
          </Badge>
        </div>

        <div className="flex items-center gap-3 text-xs text-pos-gray-500">
          <span className="font-mono font-semibold text-pos-primary-800">
            {formatRupiah(produk.harga)}
          </span>
          <span>·</span>
          <span>
            Stok: <span className="font-semibold text-pos-gray-700">{produk.stok}</span> {produk.satuan}
          </span>
          {produk.kategori && (
            <>
              <span>·</span>
              <span>{produk.kategori.nama}</span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onStokMasuk}
          className="w-10 h-10 rounded-lg text-pos-gray-500 hover:bg-pos-green-50 hover:text-pos-green-700 flex items-center justify-center transition-colors"
          aria-label="Tambah stok"
          title="Tambah stok"
        >
          <PackagePlus className="w-4 h-4" />
        </button>

        {isOwner && (
          <button
            onClick={onEdit}
            className="w-10 h-10 rounded-lg text-pos-gray-500 hover:bg-pos-primary-50 hover:text-pos-primary-800 flex items-center justify-center transition-colors"
            aria-label="Edit produk"
            title="Edit produk"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}