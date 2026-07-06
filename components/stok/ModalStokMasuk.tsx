"use client"

import { useState } from "react"
import { Modal, Input, Button } from "@/components/ui"
import { useStokMasuk } from "@/hooks/useProduk"
import type { Produk } from "@/types"
import { PackagePlus } from "lucide-react"

interface Props {
  open: boolean
  onClose: () => void
  produk: Produk | null
}

export function ModalStokMasuk({ open, onClose, produk }: Props) {
  const [jumlah, setJumlah] = useState("")
  const [catatan, setCatatan] = useState("")
  const stokMasuk = useStokMasuk()

  if (!produk) return null

  const jumlahNum = parseInt(jumlah) || 0

  const handleSubmit = () => {
    if (jumlahNum <= 0) return

    stokMasuk.mutate(
      {
        produkId: produk.id,
        jumlah: jumlahNum,
        catatan: catatan.trim() || undefined,
      },
      {
        onSuccess: () => {
          setJumlah("")
          setCatatan("")
          onClose()
        },
      }
    )
  }

  const handleClose = () => {
    setJumlah("")
    setCatatan("")
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Tambah Stok" size="sm">
      <div className="p-5 space-y-4">
        {/* Info produk */}
        <div className="p-4 bg-pos-gray-50 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pos-primary-100 flex items-center justify-center">
              <PackagePlus className="w-5 h-5 text-pos-primary-800" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-pos-gray-900 truncate">
                {produk.nama}
              </p>
              <p className="text-xs text-pos-gray-500">
                Stok saat ini: {produk.stok} {produk.satuan}
              </p>
            </div>
          </div>
        </div>

        {/* Input jumlah */}
        <Input
          label="Jumlah Masuk *"
          type="number"
          inputMode="numeric"
          value={jumlah}
          onChange={(e) => setJumlah(e.target.value)}
          placeholder="0"
          helperText={
            jumlahNum > 0
              ? `Stok akan menjadi ${produk.stok + jumlahNum} ${produk.satuan}`
              : undefined
          }
          autoFocus
        />

        {/* Catatan */}
        <div>
          <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
            Catatan (opsional)
          </label>
          <textarea
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: Restock dari supplier ABC"
            rows={2}
            className="w-full rounded-xl border border-pos-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100 resize-none"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={stokMasuk.isPending}
            fullWidth
          >
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={jumlahNum <= 0}
            loading={stokMasuk.isPending}
            fullWidth
          >
            Tambah Stok
          </Button>
        </div>
      </div>
    </Modal>
  )
}