"use client"

import { Modal, Button, ConfirmDialog } from "@/components/ui"
import { FormProduk } from "./FormProduk"
import { useUpdateProduk, useDeleteProduk } from "@/hooks/useProduk"
import { useState } from "react"
import { Trash2 } from "lucide-react"
import type { Produk } from "@/types"

interface Props {
  open: boolean
  onClose: () => void
  produk: Produk | null
}

export function ModalEditProduk({ open, onClose, produk }: Props) {
  const updateMutation = useUpdateProduk()
  const deleteMutation = useDeleteProduk()
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  if (!produk) return null

  const handleSubmit = (data: Parameters<typeof updateMutation.mutate>[0]["data"]) => {
    updateMutation.mutate(
      { id: produk.id, data },
      {
        onSuccess: () => onClose(),
      }
    )
  }

  const handleDelete = () => {
    deleteMutation.mutate(produk.id, {
      onSuccess: () => {
        setShowConfirmDelete(false)
        onClose()
      },
    })
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Edit Produk" size="md">
        <FormProduk
          initialData={produk}
          onSubmit={handleSubmit}
          onCancel={onClose}
          loading={updateMutation.isPending}
          submitLabel="Simpan Perubahan"
        />

        <div className="px-5 pb-5 pt-2 border-t border-pos-gray-100">
          <Button
            variant="danger"
            onClick={() => setShowConfirmDelete(true)}
            fullWidth
          >
            <Trash2 className="w-4 h-4" />
            Hapus Produk
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDelete}
        title={`Hapus ${produk.nama}?`}
        description="Produk akan disembunyikan dari daftar tapi data transaksi lama tetap ada. Aksi ini bisa dipulihkan nanti."
        confirmText="Ya, Hapus"
        loading={deleteMutation.isPending}
      />
    </>
  )
}