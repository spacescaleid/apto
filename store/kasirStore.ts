import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { ItemKeranjang } from "@/types"

interface KasirState {
  items: ItemKeranjang[]

  tambahItem: (produk: {
    id: string
    nama: string
    harga: number
    hargaModal: number | null
    stokTersedia: number
  }) => { success: boolean; message?: string }

  kurangiItem: (produkId: string) => void
  hapusItem: (produkId: string) => void
  updateJumlah: (produkId: string, jumlah: number) => void
  kosongkanKeranjang: () => void

  getTotal: () => number
  getJumlahItem: () => number
  getItem: (produkId: string) => ItemKeranjang | undefined
}

export const useKasirStore = create<KasirState>()(
  persist(
    (set, get) => ({
      items: [],

      tambahItem: (produk) => {
        const existing = get().items.find((i) => i.produkId === produk.id)
        const jumlahSaatIni = existing?.jumlah || 0

        // Cek stok
        if (jumlahSaatIni >= produk.stokTersedia) {
          return {
            success: false,
            message: `Stok ${produk.nama} tinggal ${produk.stokTersedia}`,
          }
        }

        set((state) => {
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.produkId === produk.id
                  ? {
                      ...item,
                      jumlah: item.jumlah + 1,
                      subtotal: (item.jumlah + 1) * item.harga,
                    }
                  : item
              ),
            }
          }

          return {
            items: [
              ...state.items,
              {
                produkId: produk.id,
                nama: produk.nama,
                harga: produk.harga,
                hargaModal: produk.hargaModal,
                jumlah: 1,
                subtotal: produk.harga,
                stokTersedia: produk.stokTersedia,
              },
            ],
          }
        })

        return { success: true }
      },

      kurangiItem: (produkId) => {
        set((state) => {
          const existing = state.items.find((i) => i.produkId === produkId)
          if (!existing) return state

          if (existing.jumlah <= 1) {
            return {
              items: state.items.filter((i) => i.produkId !== produkId),
            }
          }

          return {
            items: state.items.map((item) =>
              item.produkId === produkId
                ? {
                    ...item,
                    jumlah: item.jumlah - 1,
                    subtotal: (item.jumlah - 1) * item.harga,
                  }
                : item
            ),
          }
        })
      },

      hapusItem: (produkId) => {
        set((state) => ({
          items: state.items.filter((i) => i.produkId !== produkId),
        }))
      },

      updateJumlah: (produkId, jumlah) => {
        if (jumlah <= 0) {
          get().hapusItem(produkId)
          return
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.produkId === produkId
              ? {
                  ...item,
                  jumlah,
                  subtotal: jumlah * item.harga,
                }
              : item
          ),
        }))
      },

      kosongkanKeranjang: () => set({ items: [] }),

      getTotal: () =>
        get().items.reduce((total, item) => total + item.subtotal, 0),

      getJumlahItem: () =>
        get().items.reduce((total, item) => total + item.jumlah, 0),

      getItem: (produkId) =>
        get().items.find((i) => i.produkId === produkId),
    }),
    {
      name: "apto-kasir-cart",
    }
  )
)
