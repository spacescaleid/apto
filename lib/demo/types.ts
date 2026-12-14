// Lapisan sandbox untuk akun demo. Perubahan pengunjung tidak pernah dikirim
// ke server; semuanya disimpan di localStorage browser masing-masing.

export interface DemoProduk {
  id: string
  nama: string
  harga: number
  hargaModal: number | null
  stok: number
  stokMinimal: number
  barcode: string | null
  satuan: string
  aktif: boolean
  kategoriId: string | null
  kategori: { id: string; nama: string } | null
}

export interface DemoKategori {
  id: string
  nama: string
  urutan: number
  jumlahProduk?: number
}

export interface DemoPelanggan {
  id: string
  nama: string
  telepon: string | null
  createdAt?: string
}

export interface DemoUser {
  id: string
  nama: string
  role: "OWNER" | "KASIR"
  aktif: boolean
  createdAt?: string
}

export interface DemoTransaksiItem {
  produkId: string
  namaProduk: string
  hargaSatuan: number
  hargaModal: number | null
  jumlah: number
  subtotal: number
}

export interface DemoTransaksi {
  id: string
  nomorStruk: string
  subtotal: number
  diskon: number
  total: number
  metodeBayar: "TUNAI" | "QRIS" | "TRANSFER"
  dibayar: number
  kembalian: number
  status: "SELESAI" | "DIBATALKAN" | "HUTANG"
  pelangganId?: string | null
  createdAt: string
  items: DemoTransaksiItem[]
}

interface Patchable<T> {
  updated: Record<string, Partial<T>>
  created: T[]
  deleted: string[]
}

export interface DemoOverlay {
  version: 1
  produk: Patchable<DemoProduk>
  kategori: Patchable<DemoKategori>
  pelanggan: Patchable<DemoPelanggan>
  users: Patchable<DemoUser>
  transaksi: DemoTransaksi[]
  // produkId -> perubahan stok relatif terhadap angka server (positif masuk,
  // negatif keluar karena transaksi). Disimpan sebagai delta supaya tidak
  // perlu tahu nilai awal dari server.
  stokDelta: Record<string, number>
  // hutangId -> total pembayaran tambahan dari pengunjung demo
  bayarHutang: Record<string, number>
  toko: Record<string, unknown> | null
  wa: Record<string, unknown> | null
}

function emptyPatchable<T>(): Patchable<T> {
  return { updated: {}, created: [], deleted: [] }
}

export function createEmptyOverlay(): DemoOverlay {
  return {
    version: 1,
    produk: emptyPatchable<DemoProduk>(),
    kategori: emptyPatchable<DemoKategori>(),
    pelanggan: emptyPatchable<DemoPelanggan>(),
    users: emptyPatchable<DemoUser>(),
    transaksi: [],
    stokDelta: {},
    bayarHutang: {},
    toko: null,
    wa: null,
  }
}
