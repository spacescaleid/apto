"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { showToast } from "@/components/ui"

export interface PelangganListItem {
  id: string
  nama: string
  telepon: string | null
  totalHutang: number
  jumlahHutangAktif: number
  createdAt: string
}

export interface HutangDetail {
  id: string
  jumlah: number
  dibayar: number
  sisa: number
  status: "BELUM_LUNAS" | "LUNAS"
  catatan: string | null
  createdAt: string
  transaksi: {
    nomorStruk: string
    createdAt: string
    total: number
  }
  pembayaran: Array<{
    id: string
    jumlah: number
    catatan: string | null
    createdAt: string
  }>
}

export interface PelangganDetail {
  id: string
  nama: string
  telepon: string | null
  totalHutang: number
  hutang: HutangDetail[]
}

// GET all pelanggan
export function usePelanggan() {
  return useQuery<{ pelanggan: PelangganListItem[] }>({
    queryKey: ["pelanggan"],
    queryFn: async () => {
      const res = await fetch("/api/pelanggan")
      if (!res.ok) throw new Error("Gagal ambil pelanggan")
      return res.json()
    },
  })
}

// GET detail pelanggan
export function usePelangganDetail(id: string | null) {
  return useQuery<{ pelanggan: PelangganDetail }>({
    queryKey: ["pelanggan", id],
    queryFn: async () => {
      const res = await fetch(`/api/pelanggan/${id}`)
      if (!res.ok) throw new Error("Gagal ambil detail")
      return res.json()
    },
    enabled: !!id,
  })
}

// Create pelanggan
export function useCreatePelanggan() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: { nama: string; telepon?: string }) => {
      const res = await fetch("/api/pelanggan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pelanggan"] })
      showToast.success("Pelanggan berhasil ditambahkan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// Bayar hutang
export function useBayarHutang() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      hutangId,
      jumlah,
      catatan,
    }: {
      hutangId: string
      jumlah: number
      catatan?: string
    }) => {
      const res = await fetch(`/api/hutang/${hutangId}/bayar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jumlah, catatan }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal bayar")
      return json
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["pelanggan"] })
      showToast.success(
        data.lunas ? "Hutang lunas! 🎉" : "Pembayaran dicatat"
      )
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}