"use client"

import { useState, useMemo } from "react"
import { Modal, Input, Button, EmptyState, Skeleton } from "@/components/ui"
import { usePelanggan, useCreatePelanggan } from "@/hooks/usePelanggan"
import { useDebounce } from "@/hooks/useDebounce"
import { formatRupiah } from "@/lib/utils"
import { Search, Plus, Users, UserPlus } from "lucide-react"
import type { PelangganListItem } from "@/hooks/usePelanggan"

interface Props {
  open: boolean
  onClose: () => void
  onSelect: (pelanggan: PelangganListItem) => void
}

export function ModalPilihPelanggan({ open, onClose, onSelect }: Props) {
  const [search, setSearch] = useState("")
  const [showTambah, setShowTambah] = useState(false)
  const [namaBaru, setNamaBaru] = useState("")
  const [teleponBaru, setTeleponBaru] = useState("")

  const debouncedSearch = useDebounce(search, 200)
  const { data, isLoading } = usePelanggan()
  const createMutation = useCreatePelanggan()

  const filtered = useMemo(() => {
    const list = data?.pelanggan || []
    if (!debouncedSearch) return list
    return list.filter((p) =>
      p.nama.toLowerCase().includes(debouncedSearch.toLowerCase())
    )
  }, [data, debouncedSearch])

  const handleTambah = () => {
    if (!namaBaru.trim()) return

    createMutation.mutate(
      {
        nama: namaBaru.trim(),
        telepon: teleponBaru.trim() || undefined,
      },
      {
        onSuccess: (result) => {
          onSelect({
            id: result.pelanggan.id,
            nama: result.pelanggan.nama,
            telepon: result.pelanggan.telepon,
            totalHutang: 0,
            jumlahHutangAktif: 0,
            createdAt: result.pelanggan.createdAt,
          })
          setShowTambah(false)
          setNamaBaru("")
          setTeleponBaru("")
        },
      }
    )
  }

  const handleCloseAll = () => {
    setShowTambah(false)
    setNamaBaru("")
    setTeleponBaru("")
    setSearch("")
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleCloseAll}
      title={showTambah ? "Pelanggan Baru" : "Pilih Pelanggan"}
      size="md"
    >
      {showTambah ? (
        <div className="p-5 space-y-4">
          <Input
            label="Nama Pelanggan *"
            value={namaBaru}
            onChange={(e) => setNamaBaru(e.target.value)}
            placeholder="Contoh: Pak Budi"
            autoFocus
          />

          <Input
            label="Nomor Telepon"
            type="tel"
            inputMode="tel"
            value={teleponBaru}
            onChange={(e) => setTeleponBaru(e.target.value)}
            placeholder="Opsional"
          />

          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setShowTambah(false)}
              disabled={createMutation.isPending}
              fullWidth
            >
              Kembali
            </Button>
            <Button
              onClick={handleTambah}
              disabled={!namaBaru.trim()}
              loading={createMutation.isPending}
              fullWidth
            >
              Simpan & Pilih
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col max-h-[70vh]">
          {/* Search + Tambah */}
          <div className="p-4 border-b border-pos-gray-100 space-y-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pos-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari nama pelanggan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white pl-10 pr-4 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
              />
            </div>

            <Button
              variant="secondary"
              onClick={() => setShowTambah(true)}
              fullWidth
            >
              <UserPlus className="w-4 h-4" />
              Tambah Pelanggan Baru
            </Button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<Users className="w-12 h-12" />}
                title={
                  debouncedSearch
                    ? "Pelanggan tidak ditemukan"
                    : "Belum ada pelanggan"
                }
                description={
                  debouncedSearch
                    ? `Tidak ada hasil untuk "${debouncedSearch}"`
                    : "Tambahkan pelanggan baru untuk mencatat hutang."
                }
              />
            ) : (
              <div>
                {filtered.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onSelect(p)}
                    className="w-full flex items-center justify-between p-4 hover:bg-pos-gray-50 border-b border-pos-gray-100 last:border-0 transition-colors text-left"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-pos-gray-900 truncate">
                        {p.nama}
                      </p>
                      {p.telepon && (
                        <p className="text-xs text-pos-gray-500 mt-0.5">
                          {p.telepon}
                        </p>
                      )}
                    </div>

                    {p.totalHutang > 0 && (
                      <div className="text-right shrink-0 ml-3">
                        <p className="text-11 text-pos-amber-700 font-medium">
                          Hutang lama
                        </p>
                        <p className="text-sm font-bold text-pos-amber-700 tabular-nums font-mono">
                          {formatRupiah(p.totalHutang)}
                        </p>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}