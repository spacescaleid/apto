"use client"

import { useState, useMemo } from "react"
import { Search } from "lucide-react"
import { useKasirStore } from "@/store/kasirStore"
import { useDebounce } from "@/hooks/useDebounce"
import { useProduk, useKategori } from "@/hooks/useProduk"
import { showToast } from "@/components/ui"
import { ProdukCard } from "./ProdukCard"
import { KategoriFilter } from "./KategoriFilter"
import { Keranjang } from "./Keranjang"
import { FloatingBar } from "./FloatingBar"
import { ModalBayar } from "./ModalBayar"
import { Modal } from "@/components/ui"
import { EmptyState } from "@/components/ui"
import { Skeleton } from "@/components/ui"
import { Package } from "lucide-react"

interface ProdukData {
  id: string
  nama: string
  harga: number
  hargaModal: number | null
  stok: number
  stokMinimal: number
  satuan: string
  kategori: string | null
  barcode: string | null
}

interface KategoriData {
  id: string
  nama: string
}

interface Props {
  // Opsional: bila tidak diberikan, data diambil lewat /api. Semua halaman
  // memakai jalur ini supaya lapisan sandbox demo berlaku seragam.
  produk?: ProdukData[]
  kategori?: KategoriData[]
}

export function KasirView({ produk, kategori }: Props = {}) {
  const [search, setSearch] = useState("")
  const [kategoriAktif, setKategoriAktif] = useState<string | null>(null)
  const [showBayar, setShowBayar] = useState(false)
  const [showKeranjangMobile, setShowKeranjangMobile] = useState(false)

  const debouncedSearch = useDebounce(search, 200)

  const { tambahItem, kurangiItem, getItem } = useKasirStore()

  const { data: produkData, isLoading: loadingProduk } = useProduk()
  const { data: kategoriData, isLoading: loadingKategori } = useKategori()

  const produkList: ProdukData[] = useMemo(() => {
    if (produk) return produk
    return (produkData?.produk ?? [])
      .filter((p) => p.aktif !== false)
      .map((p) => ({
        id: p.id,
        nama: p.nama,
        harga: p.harga,
        hargaModal: p.hargaModal,
        stok: p.stok,
        stokMinimal: p.stokMinimal,
        satuan: p.satuan,
        kategori: p.kategori?.nama ?? null,
        barcode: p.barcode,
      }))
  }, [produk, produkData])

  const kategoriList: KategoriData[] = useMemo(() => {
    if (kategori) return kategori
    return (kategoriData?.kategori ?? []).map((k) => ({ id: k.id, nama: k.nama }))
  }, [kategori, kategoriData])

  const loading = !produk && (loadingProduk || loadingKategori)

  const produkFiltered = useMemo(() => {
    return produkList.filter((p) => {
      const searchLower = debouncedSearch.toLowerCase()
      const matchSearch =
        !debouncedSearch ||
        p.nama.toLowerCase().includes(searchLower) ||
        p.barcode?.toLowerCase().includes(searchLower)

      const matchKategori = !kategoriAktif || p.kategori === kategoriAktif

      return matchSearch && matchKategori
    })
  }, [produkList, debouncedSearch, kategoriAktif])

  const handleTambah = (p: ProdukData) => {
    const result = tambahItem({
      id: p.id,
      nama: p.nama,
      harga: p.harga,
      hargaModal: p.hargaModal,
      stokTersedia: p.stok,
    })

    if (!result.success && result.message) {
      showToast.warning(result.message)
    }
  }

  const handleKurangi = (produkId: string) => {
    kurangiItem(produkId)
  }

  return (
    <div className="flex h-full">
      {/* PANEL KIRI: Produk */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header sticky */}
        <div className="px-4 py-3 border-b border-pos-gray-200 bg-white shrink-0 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pos-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari produk atau scan barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white pl-10 pr-4 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
            />
          </div>

          <KategoriFilter
            kategoris={kategoriList}
            aktif={kategoriAktif}
            onChange={setKategoriAktif}
          />
        </div>

        {/* Grid Produk */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
          ) : produkFiltered.length === 0 ? (
            <EmptyState
              icon={<Package className="w-12 h-12" />}
              title={
                debouncedSearch
                  ? "Produk tidak ditemukan"
                  : "Belum ada produk"
              }
              description={
                debouncedSearch
                  ? `Tidak ada hasil untuk "${debouncedSearch}"`
                  : "Tambahkan produk di menu Stok"
              }
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-24 md:pb-4">
              {produkFiltered.map((p) => {
                const item = getItem(p.id)
                const jumlah = item?.jumlah || 0

                return (
                  <ProdukCard
                    key={p.id}
                    nama={p.nama}
                    harga={p.harga}
                    stok={p.stok}
                    stokMinimal={p.stokMinimal}
                    satuan={p.satuan}
                    jumlahDiKeranjang={jumlah}
                    onClick={() => handleTambah(p)}
                    onIncrease={jumlah > 0 ? () => handleTambah(p) : undefined}
                    onDecrease={jumlah > 0 ? () => handleKurangi(p.id) : undefined}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* PANEL KANAN: Keranjang (tablet landscape ke atas) */}
      <div className="hidden lg:flex w-80 xl:w-96 border-l border-pos-gray-200 bg-white shrink-0">
        <Keranjang onBayar={() => setShowBayar(true)} className="w-full" />
      </div>

      {/* Floating Bar (mobile & tablet portrait) */}
      <div className="lg:hidden">
        <FloatingBar onClick={() => setShowKeranjangMobile(true)} />
      </div>

      {/* Modal Keranjang Mobile */}
      <Modal
        open={showKeranjangMobile}
        onClose={() => setShowKeranjangMobile(false)}
        title="Keranjang"
      >
        <div className="h-[70vh] flex flex-col">
          <Keranjang
            onBayar={() => {
              setShowKeranjangMobile(false)
              setShowBayar(true)
            }}
            className="flex-1"
          />
        </div>
      </Modal>

      {/* Modal Bayar */}
      <ModalBayar open={showBayar} onClose={() => setShowBayar(false)} />
    </div>
  )
}