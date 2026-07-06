import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("id-ID").format(num)
}

export function formatTanggal(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date))
}

export function formatTanggalPendek(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date))
}

export function formatWaktu(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date))
}

export function formatTanggalWaktu(date: Date | string): string {
  return formatTanggalPendek(date) + " " + formatWaktu(date)
}

export function formatRelatif(date: Date | string): string {
  const now = new Date()
  const target = new Date(date)
  const diffMs = now.getTime() - target.getTime()

  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return "Baru saja"
  if (minutes < 60) return minutes + " menit lalu"
  if (hours < 24) return hours + " jam lalu"
  if (days < 7) return days + " hari lalu"
  if (days < 30) return Math.floor(days / 7) + " minggu lalu"
  if (days < 365) return Math.floor(days / 30) + " bulan lalu"
  return Math.floor(days / 365) + " tahun lalu"
}

export function generateNomorStruk(urutan: number): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const nomor = String(urutan).padStart(4, "0")
  return "TRX-" + yyyy + mm + dd + "-" + nomor
}

export function parseNumberID(str: string): number {
  const cleaned = str.replace(/[^\d]/g, "")
  return parseInt(cleaned, 10) || 0
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "..."
}

export function getStatusStok(
  stok: number,
  stokMinimal: number = 5
): "aman" | "menipis" | "habis" {
  if (stok <= 0) return "habis"
  if (stok <= stokMinimal) return "menipis"
  return "aman"
}