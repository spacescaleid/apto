"use client"

import { useState, useEffect } from "react"
import { Modal, Input, Button, ConfirmDialog } from "@/components/ui"
import { useUpdateUser } from "@/hooks/usePengaturan"
import type { UserInfo } from "@/hooks/usePengaturan"

interface Props {
  open: boolean
  onClose: () => void
  user: UserInfo | null
  isCurrentUser: boolean
}

export function ModalEditKasir({ open, onClose, user, isCurrentUser }: Props) {
  const [nama, setNama] = useState("")
  const [pin, setPin] = useState("")
  const [showConfirmDeactivate, setShowConfirmDeactivate] = useState(false)
  const updateMutation = useUpdateUser()

  useEffect(() => {
    if (user) {
      setNama(user.nama)
      setPin("")
    }
  }, [user])

  if (!user) return null

  const handleSave = () => {
    const data: { nama?: string; pin?: string } = {}
    if (nama.trim() !== user.nama) data.nama = nama.trim()
    if (pin.length === 6) data.pin = pin

    if (Object.keys(data).length === 0) {
      onClose()
      return
    }

    updateMutation.mutate(
      { id: user.id, data },
      {
        onSuccess: () => {
          setPin("")
          onClose()
        },
      }
    )
  }

  const handleToggleAktif = () => {
    if (user.aktif) {
      setShowConfirmDeactivate(true)
    } else {
      updateMutation.mutate(
        { id: user.id, data: { aktif: true } },
        { onSuccess: () => onClose() }
      )
    }
  }

  const handleDeactivate = () => {
    updateMutation.mutate(
      { id: user.id, data: { aktif: false } },
      {
        onSuccess: () => {
          setShowConfirmDeactivate(false)
          onClose()
        },
      }
    )
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Edit Kasir" size="sm">
        <div className="p-5 space-y-4">
          <Input
            label="Nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />

          <Input
            label="PIN Baru (opsional)"
            type="text"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
            placeholder="Kosongkan jika tidak diubah"
            helperText={pin.length > 0 && pin.length < 6 ? "PIN harus 6 digit" : "6 digit angka"}
          />

          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={updateMutation.isPending}
              fullWidth
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              loading={updateMutation.isPending}
              disabled={!nama.trim() || (pin.length > 0 && pin.length < 6)}
              fullWidth
            >
              Simpan
            </Button>
          </div>

          {!isCurrentUser && (
            <div className="pt-3 border-t border-pos-gray-100">
              <Button
                variant={user.aktif ? "danger" : "primary"}
                onClick={handleToggleAktif}
                disabled={updateMutation.isPending}
                fullWidth
              >
                {user.aktif ? "Nonaktifkan User" : "Aktifkan Kembali"}
              </Button>
              {user.aktif && (
                <p className="text-11 text-pos-gray-500 mt-2 text-center">
                  User yang dinonaktifkan tidak bisa login lagi
                </p>
              )}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={showConfirmDeactivate}
        onClose={() => setShowConfirmDeactivate(false)}
        onConfirm={handleDeactivate}
        title={`Nonaktifkan ${user.nama}?`}
        description="User ini tidak akan bisa login lagi. Kamu bisa mengaktifkannya kembali kapan saja."
        confirmText="Ya, Nonaktifkan"
        loading={updateMutation.isPending}
      />
    </>
  )
}