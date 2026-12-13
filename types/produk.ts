export interface Kategori {
  id: string
  nama: string
  urutan: number
}

export interface Produk {
  id: string
  nama: string
  harga: number
  hargaModal: number | null
  stok: number
  stokMinimal: number
  barcode: string | null
  satuan: string
  aktif: boolean
  kategori: Kategori | null
  kategoriId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ProdukFormData {
  nama: string
  harga: number
  hargaModal?: number | null
  stok: number
  stokMinimal: number
  barcode?: string | null
  satuan: string
  kategoriId?: string | null
}

export interface PenerimaanBarangData {
  produkId: string
  jumlah: number
  catatan?: string
}
