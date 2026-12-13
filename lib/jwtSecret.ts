const FALLBACK_SECRET = "fallback-secret-ganti-ini-minimum-32-chars"

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET wajib diset di production")
    }
    return new TextEncoder().encode(FALLBACK_SECRET)
  }

  return new TextEncoder().encode(secret)
}
