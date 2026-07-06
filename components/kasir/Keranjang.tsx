"use client"

import { useKasirStore } from "@/store/kasirStore"
import { formatRupiah, cn } from "@/lib/utils"
import { Button, EmptyState } from "@/components/ui"
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react"

interface Props {
  onBayar: () => void
  className?: string
}

export function Keranjang({ onBayar, className }: Props) {
  const {
    items,
    tambahItem,
    kurangiItem,
    hapusItem,
    kosongkanKeranjang,
    getTotal,
    getJumlahItem,
  } = useKasirStore()

  const total = getTotal()
  const jumlahItem = getJumlahItem()

  if (items.length === 0) {
    return (
      <div className={cn("flex flex-col h-full", className)}>
        <div className="px-4 py-3 border-b border-pos-gray-200 shrink-0">
          <h2 className="font-semibold text-sm text-pos-gray-900">Keranjang</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            icon={<ShoppingCart className="w-12 h-12" />}
            title="Keranjang kosong"
            description="Tap produk untuk menambahkan ke keranjang."
          />
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-pos-gray-200 flex items-center justify-between shrink-0">
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Keranjang ({jumlahItem})
        </h2>
        <button
          onClick={kosongkanKeranjang}
          className="text-13 text-pos-red-600 hover:text-pos-red-700 font-medium"
        >
          Kosongkan
        </button>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.produkId}
            className="px-4 py-3 border-b border-pos-gray-100 last:border-0"
          >
            <div className="flex justify-between items-start mb-2 gap-2">
              <p className="text-sm font-medium text-pos-gray-900 leading-tight flex-1">
                {item.nama}
              </p>
              <button
                onClick={() => hapusItem(item.produkId)}
                className="text-pos-gray-400 hover:text-pos-red-600 transition-colors shrink-0 -mt-1 -mr-1 p-1"
                aria-label={`Hapus ${item.nama}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => kurangiItem(item.produkId)}
                  className="w-8 h-8 rounded-lg bg-pos-gray-100 hover:bg-pos-gray-200 active:bg-pos-gray-300 flex items-center justify-center transition-colors"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <span className="text-sm font-semibold w-8 text-center tabular-nums">
                  {item.jumlah}
                </span>

                <button
                  onClick={() =>
                    tambahItem({
                      id: item.produkId,
                      nama: item.nama,
                      harga: item.harga,
                      hargaModal: item.hargaModal,
                      stokTersedia: item.stokTersedia,
                    })
                  }
                  className="w-8 h-8 rounded-lg bg-pos-primary-100 hover:bg-pos-primary-200 text-pos-primary-800 flex items-center justify-center transition-colors"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm font-semibold text-pos-gray-900 tabular-nums font-mono">
                {formatRupiah(item.subtotal)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-pos-gray-200 p-4 space-y-3 shrink-0 bg-white">
        <div className="flex justify-between items-center">
          <span className="text-sm text-pos-gray-500">Total</span>
          <span className="text-xl font-bold text-pos-gray-900 tabular-nums font-mono">
            {formatRupiah(total)}
          </span>
        </div>

        <Button
          onClick={onBayar}
          variant="success"
          size="lg"
          fullWidth
        >
          Bayar
        </Button>
      </div>
    </div>
  )
}
