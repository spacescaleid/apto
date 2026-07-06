// ============================================
// SHARED TYPES
// ============================================

export type Role = "OWNER" | "KASIR"

export type MetodeBayar = "TUNAI" | "QRIS" | "TRANSFER"

export type StatusTransaksi = "SELESAI" | "DIBATALKAN" | "HUTANG"

export type StatusHutang = "BELUM_LUNAS" | "LUNAS"

export type StatusStok = "aman" | "menipis" | "habis"

export type TipeAkses =
  | "TRIAL"
  | "AKTIF"
  | "GRACE_PERIOD"
  | "SUSPENDED"
  | "CHURNED"

// ============================================
// SESSION
// ============================================

export interface SessionPayload {
  userId: string
  tokoId: string
  role: Role
  nama: string
}

// ============================================
// API RESPONSE
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// ============================================
// COMMON UI PROPS
// ============================================

export interface WithChildren {
  children: React.ReactNode
}

export interface WithClassName {
  className?: string
}

// Export semua types dari file lain
export * from "./produk"
export * from "./kasir"
export * from "./hutang"
export * from "./laporan"
