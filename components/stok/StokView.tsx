"use client"

import { useState, useMemo } from "react"
import { Search, Plus, Package } from "lucide-react"
import { useProduk } from "@/hooks/useProduk"
import { useDebounce } from "@/hooks/useDebounce"
import { getStatusStok } from "@/lib/utils"
import { Button, EmptyState, Skeleton } from "@/components/ui"
import { ProdukListItem } from "./ProdukListItem"
import { StokFilter } from "./StokFilter"
import { ModalTambahProduk } from "./ModalTambahProduk"
import { ModalEditProduk } from "./ModalEditProduk"
import { ModalStokMasuk } from "./ModalStokMasuk"
import type { Produk, Role } from "@/types"

interface Props {
  role: Role
}

export function StokView({ role }: Props) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"semua" | "aman" | "menipis" | "habis">(
    "semua"
  )
  const [showTambah, setShowTambah] = useState(false)
  const [editProduk, setEditProduk] = useState<Produk | null>(null)
  const [stokMasukProduk, setStokMasukProduk] = useState<Produk | null>(null)

  const debouncedSearch = useDebounce(search, 200)
  const { data, isLoading } = useProduk()

  const isOwner = role === "OWNER"
  const allProduk = useMemo(
    () => (data?.produk || []).filter((p) => p.aktif),
    [data]
  )

  // Jumlah per status
  const jumlah = useMemo(() => {
    const menipis = allProduk.filter(
      (p) => getStatusStok(p.stok, p.stokMinimal) === "menipis"
    ).length
    const habis = allProduk.filter(
      (p) => getStatusStok(p.stok, p.stokMinimal) === "habis"
    ).length

    return {
      semua: allProduk.length,
      menipis,
      habis,
    }
  }, [allProduk])

  // Filter & search
  const filteredProduk = useMemo(() => {
    return allProduk.filter((p) => {
      const searchLower = debouncedSearch.toLowerCase()
      const matchSearch =
        !debouncedSearch ||
        p.nama.toLowerCase().includes(searchLower) ||
        p.barcode?.toLowerCase().includes(searchLower)

      const status = getStatusStok(p.stok, p.stokMinimal)
      const matchFilter = filter === "semua" || status === filter

      return matchSearch && matchFilter
    })
  }, [allProduk, debouncedSearch, filter])

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 md:px-6 py-4 border-b border-pos-gray-200 bg-white shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-pos-gray-900">Stok Barang</h1>
          {isOwner && (
            <Button onClick={() => setShowTambah(true)} size="md">
              <Plus className="w-4 h-4" />
              Tambah
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pos-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari produk atau barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white pl-10 pr-4 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
            />
          </div>

          {/* Filter */}
          <StokFilter aktif={filter} onChange={setFilter} jumlah={jumlah} />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-xl">
                <Skeleton className="h-4 w-2/3 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredProduk.length === 0 ? (
          <EmptyState
            icon={<Package className="w-12 h-12" />}
            title={
              debouncedSearch
                ? "Produk tidak ditemukan"
                : allProduk.length === 0
                  ? "Belum ada produk"
                  : `Tidak ada produk ${filter === "menipis" ? "yang menipis" : filter === "habis" ? "yang habis" : ""}`
            }
            description={
              !debouncedSearch && allProduk.length === 0
                ? "Tambahkan produk pertama untuk mulai berjualan."
                : undefined
            }
            action={
              isOwner && !debouncedSearch && allProduk.length === 0 ? (
                <Button onClick={() => setShowTambah(true)}>
                  <Plus className="w-4 h-4" />
                  Tambah Produk
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="bg-white">
            {filteredProduk.map((p) => (
              <ProdukListItem
                key={p.id}
                produk={p}
                onEdit={() => setEditProduk(p)}
                onStokMasuk={() => setStokMasukProduk(p)}
                isOwner={isOwner}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <ModalTambahProduk
        open={showTambah}
        onClose={() => setShowTambah(false)}
      />

      <ModalEditProduk
        open={!!editProduk}
        onClose={() => setEditProduk(null)}
        produk={editProduk}
      />

      <ModalStokMasuk
        open={!!stokMasukProduk}
        onClose={() => setStokMasukProduk(null)}
        produk={stokMasukProduk}
      />
    </div>
  )
}