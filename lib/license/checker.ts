import { jwtVerify, importSPKI } from "jose"
import { createHash } from "crypto"

export type LicenseReason =
  | "VALID"
  | "NO_LICENSE"
  | "INVALID_SIGNATURE"
  | "EXPIRED"
  | "WRONG_TOKO"
  | "CLOCK_TAMPERED"

export interface LicenseStatus {
  valid: boolean
  expired: boolean
  reason: LicenseReason
  daysRemaining: number
  tokoNama: string | null
  expiredAt: Date | null
}

export async function verifyLicense(
  licenseKey: string | null,
  tokoId: string,
  lastRunAt: Date | null
): Promise<LicenseStatus> {
  if (!licenseKey) {
    return {
      valid: false,
      expired: false,
      reason: "NO_LICENSE",
      daysRemaining: 0,
      tokoNama: null,
      expiredAt: null,
    }
  }

  try {
    const publicKeyPem = process.env.LICENSE_PUBLIC_KEY
    if (!publicKeyPem) {
      console.error("LICENSE_PUBLIC_KEY not set in env")
      return {
        valid: false,
        expired: false,
        reason: "INVALID_SIGNATURE",
        daysRemaining: 0,
        tokoNama: null,
        expiredAt: null,
      }
    }

    const publicKey = await importSPKI(publicKeyPem, "ES256")

    let payload: Record<string, unknown>
    try {
      const result = await jwtVerify(licenseKey, publicKey, {
        clockTolerance: 99999999,
      })
      payload = result.payload as Record<string, unknown>
    } catch {
      return {
        valid: false,
        expired: false,
        reason: "INVALID_SIGNATURE",
        daysRemaining: 0,
        tokoNama: null,
        expiredAt: null,
      }
    }

    if (payload.tid !== tokoId) {
      return {
        valid: false,
        expired: false,
        reason: "WRONG_TOKO",
        daysRemaining: 0,
        tokoNama: null,
        expiredAt: null,
      }
    }

    const expectedHash = createHash("sha256")
      .update(tokoId)
      .digest("hex")
      .slice(0, 16)

    if (payload.thash !== expectedHash) {
      return {
        valid: false,
        expired: false,
        reason: "INVALID_SIGNATURE",
        daysRemaining: 0,
        tokoNama: null,
        expiredAt: null,
      }
    }

    const now = new Date()
    const expiredAt = new Date((payload.exp as number) * 1000)
    const tokoNama = (payload.toko as string) || null

    // Anti-tampering: deteksi jam mundur
    if (lastRunAt) {
      const lastRun = new Date(lastRunAt)
      // Toleransi 5 menit
      if (now.getTime() < lastRun.getTime() - 5 * 60 * 1000) {
        return {
          valid: false,
          expired: false,
          reason: "CLOCK_TAMPERED",
          daysRemaining: 0,
          tokoNama,
          expiredAt,
        }
      }
    }

    const msPerDay = 1000 * 60 * 60 * 24
    const daysRemaining = Math.ceil(
      (expiredAt.getTime() - now.getTime()) / msPerDay
    )

    if (now > expiredAt) {
      return {
        valid: false,
        expired: true,
        reason: "EXPIRED",
        daysRemaining: 0,
        tokoNama,
        expiredAt,
      }
    }

    return {
      valid: true,
      expired: false,
      reason: "VALID",
      daysRemaining,
      tokoNama,
      expiredAt,
    }
  } catch (error) {
    console.error("License verify error:", error)
    return {
      valid: false,
      expired: false,
      reason: "INVALID_SIGNATURE",
      daysRemaining: 0,
      tokoNama: null,
      expiredAt: null,
    }
  }
}