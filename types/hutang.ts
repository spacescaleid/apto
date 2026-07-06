import type { StatusHutang } from "./index"

export interface Pelanggan {
  id: string
  tokoId: string
  nama: string
  telepon: string | null
  totalHutang: number
  createdAt: Date
  updatedAt: Date
}

export interface Hutang {
  id: string
  pelangganId: string
  transaksiId: string
  jumlah: number
  dibayar: number
  sisa: number
  status: StatusHutang
  catatan: string | null
  createdAt: Date
  updatedAt: Date
}

export interface PembayaranHutang {
  id: string
  hutangId: string
  jumlah: number
  catatan: string | null
  createdAt: Date
}

export interface PelangganDenganHutang extends Pelanggan {
  hutangAktif: Hutang[]
  jumlahTransaksiHutang: number
}
