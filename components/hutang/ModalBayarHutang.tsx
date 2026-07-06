"use client"

import { useState, useMemo } from "react"
import { Modal, Input, Button } from "@/components/ui"
import { useBayarHutang } from "@/hooks/usePelanggan"
import { formatRupiah } from "@/lib/utils"
import type { HutangDetail } from "@/hooks/usePelanggan"

interface Props {
  open: boolean
  onClose: () => void
  hutang: HutangDetail | null
}

export function ModalBayarHutang({ open, onClose, hutang }: Props) {
  const [jumlahStr, setJumlahStr] = useState("")
  const [catatan, setCatatan] = useState("")
  const bayarMutation = useBayarHutang()

  const jumlah = parseInt(jumlahStr.replace(/[^\d]/g, "")) || 0
  const bisaBayar = hutang && jumlah > 0 && jumlah <= hutang.sisa

  const quickAmounts = useMemo(() => {
    if (!hutang) return []
    const half = Math.floor(hutang.sisa / 2 / 1000) * 1000
    const full = hutang.sisa
    return [half, full].filter((v, i, arr) => arr.indexOf(v) === i && v > 0)
  }, [hutang])

  if (!hutang) return null

  const handleBayar = () => {
    if (!bisaBayar) return

    bayarMutation.mutate(
      {
        hutangId: hutang.id,
        jumlah,
        catatan: catatan.trim() || undefined,
      },
      {
        onSuccess: () => {
          setJumlahStr("")
          setCatatan("")
          onClose()
        },
      }
    )
  }

  const handleClose = () => {
    if (bayarMutation.isPending) return
    setJumlahStr("")
    setCatatan("")
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Bayar Hutang" size="sm">
      <div className="p-5 space-y-4">
        {/* Info hutang */}
        <div className="p-4 bg-pos-amber-50 rounded-xl">
          <p className="font-mono text-xs text-pos-amber-700">
            {hutang.transaksi.nomorStruk}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <p className="text-11 text-pos-gray-500 uppercase tracking-wider">
                Total Hutang
              </p>
              <p className="text-sm font-bold text-pos-gray-900 font-mono">
                {formatRupiah(hutang.jumlah)}
              </p>
            </div>
            <div>
              <p className="text-11 text-pos-amber-700 uppercase tracking-wider font-medium">
                Sisa
              </p>
              <p className="text-sm font-bold text-pos-amber-700 font-mono">
                {formatRupiah(hutang.sisa)}
              </p>
            </div>
          </div>
        </div>

        {/* Input jumlah */}
        <div>
          <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
            Jumlah Bayar *
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={jumlahStr}
            onChange={(e) => setJumlahStr(e.target.value.replace(/[^\d]/g, ""))}
            className="w-full h-14 rounded-xl border border-pos-gray-300 px-4 text-center text-2xl font-bold text-pos-gray-900 font-mono tabular-nums focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
            placeholder="0"
            autoFocus
          />

          {/* Quick amount */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            {quickAmounts.map((amount) => (
              <button
                key={amount}
                onClick={() => setJumlahStr(String(amount))}
                className={`py-2 rounded-lg text-13 font-medium transition-colors ${
                  jumlah === amount
                    ? "bg-pos-primary-50 text-pos-primary-800 border-2 border-pos-primary-800"
                    : "bg-pos-gray-50 text-pos-gray-700 hover:bg-pos-gray-100 border-2 border-transparent"
                }`}
              >
                {amount === hutang.sisa ? "Lunas" : formatRupiah(amount)}
              </button>
            ))}
          </div>

          {jumlah > 0 && jumlah > hutang.sisa && (
            <p className="text-13 text-pos-red-600 mt-2">
              Maksimal {formatRupiah(hutang.sisa)}
            </p>
          )}

          {bisaBayar && jumlah < hutang.sisa && (
            <p className="text-13 text-pos-gray-500 mt-2">
              Sisa hutang: {formatRupiah(hutang.sisa - jumlah)}
            </p>
          )}
        </div>

        {/* Catatan */}
        <Input
          label="Catatan (opsional)"
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Contoh: Cicilan pertama"
        />

        <div className="flex gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={bayarMutation.isPending}
            fullWidth
          >
            Batal
          </Button>
          <Button
            onClick={handleBayar}
            disabled={!bisaBayar}
            loading={bayarMutation.isPending}
            variant="success"
            fullWidth
          >
            {jumlah === hutang.sisa ? "Lunasi" : "Bayar"}
          </Button>
        </div>
      </div>
    </Modal>
  )
}