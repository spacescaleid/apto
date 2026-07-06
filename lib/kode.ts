import { db } from "@/lib/db"

/**
 * Generate kode 6-digit unik yang belum ada di database
 */
export async function generateKodeUnik(): Promise<string> {
  let kode = ""
  let attempts = 0
  const maxAttempts = 10

  while (attempts < maxAttempts) {
    // Random 6 digit (100000 - 999999)
    kode = Math.floor(100000 + Math.random() * 900000).toString()

    // Cek apakah sudah ada
    const existing = await db.pembayaranLangganan.findUnique({
      where: { kode },
    })

    if (!existing) return kode
    attempts++
  }

  throw new Error("Gagal generate kode unik")
}