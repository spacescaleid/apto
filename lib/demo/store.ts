"use client"

import { createEmptyOverlay, type DemoOverlay } from "./types"

export const DEMO_COOKIE = "apto-demo"
export const DEMO_STORAGE_KEY = "apto-demo-sandbox"
export const DEMO_EVENT = "apto-demo-changed"

// Cookie penanda mode demo. Sengaja non-httpOnly karena hanya menandai UI;
// otorisasi tetap pada JWT httpOnly di cookie apto-session.
export function isDemoMode(): boolean {
  if (typeof document === "undefined") return false
  return document.cookie
    .split(";")
    .some((c) => c.trim() === `${DEMO_COOKIE}=1`)
}

export function readOverlay(): DemoOverlay {
  if (typeof window === "undefined") return createEmptyOverlay()

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) return createEmptyOverlay()

    const parsed = JSON.parse(raw) as Partial<DemoOverlay>
    const base = createEmptyOverlay()

    // Bentuk parsial / versi lama tidak boleh membuat aplikasi crash.
    return {
      version: 1,
      produk: { ...base.produk, ...(parsed.produk ?? {}) },
      kategori: { ...base.kategori, ...(parsed.kategori ?? {}) },
      pelanggan: { ...base.pelanggan, ...(parsed.pelanggan ?? {}) },
      users: { ...base.users, ...(parsed.users ?? {}) },
      transaksi: Array.isArray(parsed.transaksi) ? parsed.transaksi : [],
      stokDelta: parsed.stokDelta ?? {},
      bayarHutang: parsed.bayarHutang ?? {},
      toko: parsed.toko ?? null,
      wa: parsed.wa ?? null,
    }
  } catch {
    return createEmptyOverlay()
  }
}

export function writeOverlay(overlay: DemoOverlay): void {
  if (typeof window === "undefined") return

  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(overlay))
    window.dispatchEvent(new Event(DEMO_EVENT))
  } catch {
    // localStorage penuh atau diblokir: abaikan, sandbox tetap jalan di memori
    // sampai pengunjung reload.
  }
}

export function mutateOverlay(
  updater: (overlay: DemoOverlay) => DemoOverlay
): DemoOverlay {
  const next = updater(readOverlay())
  writeOverlay(next)
  return next
}

export function resetSandbox(): void {
  if (typeof window === "undefined") return

  window.localStorage.removeItem(DEMO_STORAGE_KEY)
  window.dispatchEvent(new Event(DEMO_EVENT))
}

export function hasSandboxData(): boolean {
  const o = readOverlay()
  return (
    o.transaksi.length > 0 ||
    Object.keys(o.produk.updated).length > 0 ||
    o.produk.created.length > 0 ||
    o.produk.deleted.length > 0 ||
    Object.keys(o.kategori.updated).length > 0 ||
    o.kategori.created.length > 0 ||
    o.kategori.deleted.length > 0 ||
    Object.keys(o.pelanggan.updated).length > 0 ||
    o.pelanggan.created.length > 0 ||
    Object.keys(o.users.updated).length > 0 ||
    o.users.created.length > 0 ||
    Object.keys(o.bayarHutang).length > 0 ||
    Object.keys(o.stokDelta).length > 0 ||
    o.toko !== null ||
    o.wa !== null
  )
}
