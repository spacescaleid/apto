"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { showToast } from "@/components/ui"
import type { Produk, Kategori, ProdukFormData } from "@/types"

// Fetch all produk
export function useProduk() {
  return useQuery<{ produk: Produk[] }>({
    queryKey: ["produk"],
    queryFn: async () => {
      const res = await fetch("/api/produk")
      if (!res.ok) throw new Error("Gagal ambil produk")
      return res.json()
    },
  })
}

// Fetch kategori
export function useKategori() {
  return useQuery<{ kategori: Kategori[] }>({
    queryKey: ["kategori"],
    queryFn: async () => {
      const res = await fetch("/api/kategori")
      if (!res.ok) throw new Error("Gagal ambil kategori")
      return res.json()
    },
  })
}

// Create produk
export function useCreateProduk() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: ProdukFormData) => {
      const res = await fetch("/api/produk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["produk"] })
      showToast.success("Produk berhasil ditambahkan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// Update produk
export function useUpdateProduk() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: Partial<ProdukFormData & { aktif: boolean }>
    }) => {
      const res = await fetch(`/api/produk/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["produk"] })
      showToast.success("Produk berhasil diperbarui")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// Delete produk
export function useDeleteProduk() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/produk/${id}`, { method: "DELETE" })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal hapus")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["produk"] })
      showToast.success("Produk berhasil dihapus")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// Stok masuk
export function useStokMasuk() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      produkId: string
      jumlah: number
      catatan?: string
    }) => {
      const res = await fetch("/api/stok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update stok")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["produk"] })
      showToast.success("Stok berhasil ditambahkan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}