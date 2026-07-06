"use client"

import { useState } from "react"
import { Modal, Input, Button } from "@/components/ui"
import { useCreateUser } from "@/hooks/usePengaturan"

interface Props {
  open: boolean
  onClose: () => void
}

export function ModalTambahKasir({ open, onClose }: Props) {
  const [nama, setNama] = useState("")
  const [pin, setPin] = useState("")
  const [role, setRole] = useState<"OWNER" | "KASIR">("KASIR")
  const createMutation = useCreateUser()

  const handleSubmit = () => {
    if (!nama.trim() || pin.length !== 6) return

    createMutation.mutate(
      { nama: nama.trim(), pin, role },
      {
        onSuccess: () => {
          setNama("")
          setPin("")
          setRole("KASIR")
          onClose()
        },
      }
    )
  }

  const handleClose = () => {
    if (createMutation.isPending) return
    setNama("")
    setPin("")
    setRole("KASIR")
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Tambah Kasir Baru" size="sm">
      <div className="p-5 space-y-4">
        <Input
          label="Nama *"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Contoh: Andi"
          autoFocus
        />

        <Input
          label="PIN 6 Digit *"
          type="text"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
          placeholder="000000"
          helperText="6 digit angka, gunakan yang mudah diingat"
        />

        <div>
          <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
            Peran *
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("KASIR")}
              className={`p-3 rounded-xl border-2 transition-colors text-left ${
                role === "KASIR"
                  ? "border-pos-primary-800 bg-pos-primary-50"
                  : "border-pos-gray-200 bg-white hover:border-pos-gray-300"
              }`}
            >
              <p className="font-semibold text-sm">Kasir</p>
              <p className="text-11 text-pos-gray-500 mt-0.5">
                Bisa transaksi & lihat stok
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole("OWNER")}
              className={`p-3 rounded-xl border-2 transition-colors text-left ${
                role === "OWNER"
                  ? "border-pos-primary-800 bg-pos-primary-50"
                  : "border-pos-gray-200 bg-white hover:border-pos-gray-300"
              }`}
            >
              <p className="font-semibold text-sm">Pemilik</p>
              <p className="text-11 text-pos-gray-500 mt-0.5">
                Akses penuh + laporan
              </p>
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={createMutation.isPending}
            fullWidth
          >
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!nama.trim() || pin.length !== 6}
            loading={createMutation.isPending}
            fullWidth
          >
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  )
}