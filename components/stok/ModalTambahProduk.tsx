"use client"

import { Modal } from "@/components/ui"
import { FormProduk } from "./FormProduk"
import { useCreateProduk } from "@/hooks/useProduk"

interface Props {
  open: boolean
  onClose: () => void
}

export function ModalTambahProduk({ open, onClose }: Props) {
  const createMutation = useCreateProduk()

  const handleSubmit = async (data: Parameters<typeof createMutation.mutate>[0]) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        onClose()
      },
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Tambah Produk Baru" size="md">
      <FormProduk
        onSubmit={handleSubmit}
        onCancel={onClose}
        loading={createMutation.isPending}
        submitLabel="Simpan Produk"
      />
    </Modal>
  )
}