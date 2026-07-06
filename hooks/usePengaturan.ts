"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { showToast } from "@/components/ui"

export interface TokoInfo {
  id: string
  nama: string
  alamat: string | null
  telepon: string | null
  tipeAkses: "TRIAL" | "AKTIF" | "GRACE_PERIOD" | "SUSPENDED" | "CHURNED"
  statusAktif: boolean
  tanggalDaftar: string
  jatuhTempo: string
  gracePeriodHari: number
  sisaHari: number
  sisaGrace: number
  deviceId: string | null
  terakhirOnline: string | null
}

export interface UserInfo {
  id: string
  nama: string
  role: "OWNER" | "KASIR"
  aktif: boolean
  createdAt: string
}

export interface KategoriInfo {
  id: string
  nama: string
  urutan: number
  jumlahProduk: number
}

// TOKO
export function useToko() {
  return useQuery<{ toko: TokoInfo }>({
    queryKey: ["toko"],
    queryFn: async () => {
      const res = await fetch("/api/toko")
      if (!res.ok) throw new Error("Gagal ambil data toko")
      return res.json()
    },
  })
}

export function useUpdateToko() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      nama: string
      alamat?: string
      telepon?: string
    }) => {
      const res = await fetch("/api/toko", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["toko"] })
      showToast.success("Info toko berhasil diperbarui")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// USERS
export function useUsers() {
  return useQuery<{ users: UserInfo[] }>({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch("/api/user")
      if (!res.ok) throw new Error("Gagal ambil data user")
      return res.json()
    },
  })
}

export function useCreateUser() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      nama: string
      pin: string
      role: "OWNER" | "KASIR"
    }) => {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal simpan")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] })
      showToast.success("Kasir berhasil ditambahkan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: { nama?: string; pin?: string; aktif?: boolean }
    }) => {
      const res = await fetch(`/api/user/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] })
      showToast.success("User berhasil diperbarui")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// KATEGORI
export function useKategoriPengaturan() {
  return useQuery<{ kategori: KategoriInfo[] }>({
    queryKey: ["kategori-pengaturan"],
    queryFn: async () => {
      const res = await fetch("/api/kategori")
      if (!res.ok) throw new Error("Gagal ambil kategori")
      return res.json()
    },
  })
}

export function useCreateKategori() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: { nama: string }) => {
      const res = await fetch("/api/kategori", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal simpan")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kategori-pengaturan"] })
      qc.invalidateQueries({ queryKey: ["kategori"] })
      showToast.success("Kategori berhasil ditambahkan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

export function useUpdateKategori() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      nama,
    }: {
      id: string
      nama: string
    }) => {
      const res = await fetch(`/api/kategori/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kategori-pengaturan"] })
      qc.invalidateQueries({ queryKey: ["kategori"] })
      showToast.success("Kategori berhasil diperbarui")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

export function useDeleteKategori() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/kategori/${id}`, { method: "DELETE" })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal hapus")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kategori-pengaturan"] })
      qc.invalidateQueries({ queryKey: ["kategori"] })
      showToast.success("Kategori berhasil dihapus")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

// WhatsApp Settings
export interface WaSettings {
  waNumber: string | null
  waNotifAktif: boolean
  waLaporanHarian: boolean
  waAlertStok: boolean
  waJamLaporan: string
}

export function useWaSettings() {
  return useQuery<{ settings: WaSettings }>({
    queryKey: ["wa-settings"],
    queryFn: async () => {
      const res = await fetch("/api/wa/settings")
      if (!res.ok) throw new Error("Gagal ambil setting")
      return res.json()
    },
  })
}

export function useUpdateWaSettings() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<WaSettings>) => {
      const res = await fetch("/api/wa/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal update")
      return json
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wa-settings"] })
      showToast.success("Pengaturan WA disimpan")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

export function useTestWa() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/wa/test", { method: "POST" })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal kirim test")
      return json
    },
    onSuccess: () => {
      showToast.success("Test pesan terkirim! Cek WhatsApp kamu")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}

export function useKirimLaporanHarian() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/wa/laporan-harian", { method: "POST" })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal kirim laporan")
      return json
    },
    onSuccess: () => {
      showToast.success("Laporan terkirim ke WhatsApp!")
    },
    onError: (err: Error) => {
      showToast.error(err.message)
    },
  })
}