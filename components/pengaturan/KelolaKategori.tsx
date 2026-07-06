"use client"

import { useState } from "react"
import {
  useKategoriPengaturan,
  useCreateKategori,
  useUpdateKategori,
  useDeleteKategori,
} from "@/hooks/usePengaturan"
import { Card, Button, ConfirmDialog, Skeleton, Input } from "@/components/ui"
import { Tag, Plus, Pencil, Check, X, Trash2 } from "lucide-react"
import type { KategoriInfo } from "@/hooks/usePengaturan"

export function KelolaKategori() {
  const { data, isLoading } = useKategoriPengaturan()
  const createMutation = useCreateKategori()
  const updateMutation = useUpdateKategori()
  const deleteMutation = useDeleteKategori()

  const [namaBaru, setNamaBaru] = useState("")
  const [editId, setEditId] = useState<string | null>(null)
  const [editNama, setEditNama] = useState("")
  const [deleteKategori, setDeleteKategori] = useState<KategoriInfo | null>(null)

  const handleTambah = () => {
    if (!namaBaru.trim()) return
    createMutation.mutate(
      { nama: namaBaru.trim() },
      { onSuccess: () => setNamaBaru("") }
    )
  }

  const handleStartEdit = (k: KategoriInfo) => {
    setEditId(k.id)
    setEditNama(k.nama)
  }

  const handleSaveEdit = () => {
    if (!editId || !editNama.trim()) return
    updateMutation.mutate(
      { id: editId, nama: editNama.trim() },
      {
        onSuccess: () => {
          setEditId(null)
          setEditNama("")
        },
      }
    )
  }

  const handleDelete = () => {
    if (!deleteKategori) return
    deleteMutation.mutate(deleteKategori.id, {
      onSuccess: () => setDeleteKategori(null),
    })
  }

  return (
    <>
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Tag className="w-4 h-4 text-pos-primary-800" />
          <h2 className="font-semibold text-sm text-pos-gray-900">
            Kategori Produk
          </h2>
        </div>

        {/* Tambah baru */}
        <div className="flex gap-2 mb-4">
          <Input
            value={namaBaru}
            onChange={(e) => setNamaBaru(e.target.value)}
            placeholder="Nama kategori baru..."
            onKeyDown={(e) => e.key === "Enter" && handleTambah()}
          />
          <Button
            onClick={handleTambah}
            disabled={!namaBaru.trim()}
            loading={createMutation.isPending}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-pos-gray-100 -mx-4">
            {data?.kategori.map((k) => (
              <div
                key={k.id}
                className="flex items-center gap-2 px-4 py-3"
              >
                {editId === k.id ? (
                  <>
                    <input
                      type="text"
                      value={editNama}
                      onChange={(e) => setEditNama(e.target.value)}
                      className="flex-1 h-10 rounded-lg border border-pos-primary-800 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-pos-primary-100"
                      autoFocus
                      onKeyDown={(e) => e.key === "Enter" && handleSaveEdit()}
                    />
                    <button
                      onClick={handleSaveEdit}
                      className="w-9 h-9 rounded-lg bg-pos-green-100 text-pos-green-700 hover:bg-pos-green-600 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditId(null)
                        setEditNama("")
                      }}
                      className="w-9 h-9 rounded-lg bg-pos-gray-100 text-pos-gray-500 hover:bg-pos-gray-200 flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-pos-gray-900 truncate">
                        {k.nama}
                      </p>
                      <p className="text-xs text-pos-gray-500 mt-0.5">
                        {k.jumlahProduk} produk
                      </p>
                    </div>

                    <button
                      onClick={() => handleStartEdit(k)}
                      className="w-9 h-9 rounded-lg text-pos-gray-500 hover:bg-pos-primary-50 hover:text-pos-primary-800 flex items-center justify-center transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setDeleteKategori(k)}
                      className="w-9 h-9 rounded-lg text-pos-gray-500 hover:bg-pos-red-50 hover:text-pos-red-600 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            ))}

            {data?.kategori.length === 0 && (
              <div className="text-center py-6 text-sm text-pos-gray-500">
                Belum ada kategori
              </div>
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!deleteKategori}
        onClose={() => setDeleteKategori(null)}
        onConfirm={handleDelete}
        title={`Hapus kategori "${deleteKategori?.nama}"?`}
        description={
          deleteKategori && deleteKategori.jumlahProduk > 0
            ? `Kategori ini masih dipakai oleh ${deleteKategori.jumlahProduk} produk. Pindahkan produk ke kategori lain dulu.`
            : "Kategori akan dihapus permanen."
        }
        confirmText="Ya, Hapus"
        loading={deleteMutation.isPending}
      />
    </>
  )
}