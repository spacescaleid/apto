import type { MetodeBayar, StatusTransaksi } from "./index"

export interface ItemKeranjang {
  produkId: string
  nama: string
  harga: number
  hargaModal: number | null
  jumlah: number
  subtotal: number
  stokTersedia: number
}

export interface Transaksi {
  id: string
  nomorStruk: string
  tokoId: string
  userId: string
  pelangganId: string | null
  subtotal: number
  diskon: number
  total: number
  metodeBayar: MetodeBayar
  dibayar: number
  kembalian: number
  status: StatusTransaksi
  catatan: string | null
  createdAt: Date
  items: ItemTransaksi[]
}

export interface ItemTransaksi {
  id: string
  transaksiId: string
  produkId: string
  namaProduk: string
  hargaSatuan: number
  hargaModal: number | null
  jumlah: number
  subtotal: number
}

export interface TransaksiFormData {
  items: {
    produkId: string
    namaProduk: string
    hargaSatuan: number
    hargaModal: number | null
    jumlah: number
    subtotal: number
  }[]
  subtotal: number
  diskon: number
  total: number
  metodeBayar: MetodeBayar
  dibayar: number
  kembalian: number
  pelangganId?: string
}
