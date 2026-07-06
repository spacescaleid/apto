"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input, Button, showToast } from "@/components/ui"
import { ArrowLeft, CheckCircle } from "lucide-react"

type Step = "telepon" | "otp" | "data"

export function RegisterForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>("telepon")
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // Data yang akan dikirim
  const [telepon, setTelepon] = useState("")
  const [normalizedTelepon, setNormalizedTelepon] = useState("")
  const [kode, setKode] = useState("")
  const [verificationToken, setVerificationToken] = useState("")

  // Data toko
  const [form, setForm] = useState({
    namaToko: "",
    namaOwner: "",
    pin: "",
    konfirmasiPin: "",
    alamat: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  // Step 1: Request OTP
  const handleRequestOtp = async () => {
    if (telepon.length < 10) {
      setErrors({ telepon: "Nomor minimal 10 digit" })
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch("/api/auth/request-register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telepon }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrors({ telepon: data.error || "Gagal kirim OTP" })
        setLoading(false)
        return
      }

      setNormalizedTelepon(data.telepon)
      setStep("otp")
      setCountdown(60)
      showToast.success("OTP terkirim ke WhatsApp")
    } catch {
      setErrors({ telepon: "Gagal terhubung ke server" })
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (kode.length !== 6) return

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch("/api/auth/verify-register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telepon: normalizedTelepon,
          kode,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrors({ kode: data.error || "OTP salah" })
        setKode("")
        setLoading(false)
        return
      }

      setVerificationToken(data.verificationToken)
      setStep("data")
      showToast.success("Nomor terverifikasi!")
    } catch {
      setErrors({ kode: "Gagal terhubung ke server" })
    } finally {
      setLoading(false)
    }
  }

  // Step 3: Submit final register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Record<string, string> = {}
    if (!form.namaToko.trim()) newErrors.namaToko = "Nama toko harus diisi"
    if (!form.namaOwner.trim()) newErrors.namaOwner = "Nama pemilik harus diisi"
    if (form.pin.length !== 6) newErrors.pin = "PIN harus 6 digit"
    if (form.pin !== form.konfirmasiPin)
      newErrors.konfirmasiPin = "PIN konfirmasi tidak cocok"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationToken,
          namaToko: form.namaToko,
          namaOwner: form.namaOwner,
          telepon: normalizedTelepon,
          pin: form.pin,
          alamat: form.alamat || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        showToast.error(data.error || "Gagal mendaftar")
        setLoading(false)
        return
      }

      showToast.success("Berhasil daftar! Silakan login")
      router.push("/login")
    } catch {
      showToast.error("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (countdown > 0) return
    setKode("")
    setLoading(true)
    setErrors({})

    try {
      const res = await fetch("/api/auth/request-register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telepon: normalizedTelepon }),
      })

      if (res.ok) {
        setCountdown(60)
        showToast.success("OTP baru terkirim")
      } else {
        const data = await res.json()
        setErrors({ kode: data.error || "Gagal kirim OTP" })
      }
    } catch {
      setErrors({ kode: "Gagal terhubung ke server" })
    } finally {
      setLoading(false)
    }
  }

  const handleChangeForm = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  // ==========================================
  // STEP 1: Input Telepon
  // ==========================================
  if (step === "telepon") {
    return (
      <div className="space-y-4">
        <Input
          label="Nomor WhatsApp Toko *"
          type="tel"
          inputMode="numeric"
          value={telepon}
          onChange={(e) => {
            setTelepon(e.target.value.replace(/[^\d]/g, ""))
            setErrors({})
          }}
          onKeyDown={(e) => e.key === "Enter" && handleRequestOtp()}
          placeholder="081234567890"
          error={errors.telepon}
          helperText="Kode verifikasi akan dikirim ke WhatsApp"
          autoFocus
          disabled={loading}
        />

        <Button
          onClick={handleRequestOtp}
          loading={loading}
          disabled={telepon.length < 10}
          fullWidth
          size="lg"
        >
          Kirim Kode Verifikasi
        </Button>

        <p className="text-11 text-pos-gray-500 text-center pt-2">
          Pastikan nomor WA aktif untuk terima OTP dan notifikasi
        </p>
      </div>
    )
  }

  // ==========================================
  // STEP 2: Input OTP
  // ==========================================
  if (step === "otp") {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setStep("telepon")
            setKode("")
            setErrors({})
          }}
          disabled={loading}
          className="flex items-center gap-2 text-sm text-pos-gray-500 hover:text-pos-gray-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Ganti nomor
        </button>

        <div className="text-center py-2">
          <p className="text-sm text-pos-gray-500 mb-1">Kode OTP dikirim ke</p>
          <p className="font-semibold text-pos-gray-900">{normalizedTelepon}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-pos-gray-700 mb-2 text-center">
            Masukkan 6-Digit Kode
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={kode}
            onChange={(e) => {
              const val = e.target.value.replace(/[^\d]/g, "").slice(0, 6)
              setKode(val)
              setErrors({})

              if (val.length === 6) {
                setTimeout(() => {
                  const btn = document.getElementById("verify-btn") as HTMLButtonElement
                  btn?.click()
                }, 100)
              }
            }}
            className="w-full h-16 rounded-xl border-2 border-pos-gray-300 text-center text-3xl font-bold text-pos-gray-900 font-mono tracking-[0.5em] focus:outline-none focus:border-pos-primary-800"
            placeholder="000000"
            autoFocus
            disabled={loading}
          />
        </div>

        {errors.kode && (
          <p className="text-sm text-pos-red-600 text-center">{errors.kode}</p>
        )}

        <Button
          id="verify-btn"
          onClick={handleVerifyOtp}
          loading={loading}
          disabled={kode.length !== 6}
          fullWidth
          size="lg"
        >
          Verifikasi Kode
        </Button>

        <div className="text-center pt-2">
          {countdown > 0 ? (
            <p className="text-xs text-pos-gray-500">
              Kirim ulang kode dalam {countdown} detik
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              className="text-xs text-pos-primary-800 hover:text-pos-primary-700 underline"
            >
              Kirim ulang kode OTP
            </button>
          )}
        </div>
      </div>
    )
  }

  // ==========================================
  // STEP 3: Input Data Toko
  // ==========================================
  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
        <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
        <div className="text-xs text-green-700">
          <p className="font-semibold">Nomor terverifikasi</p>
          <p>{normalizedTelepon}</p>
        </div>
      </div>

      <Input
        label="Nama Toko *"
        value={form.namaToko}
        onChange={(e) => handleChangeForm("namaToko", e.target.value)}
        placeholder="Contoh: Warung Bu Sari"
        error={errors.namaToko}
        disabled={loading}
        autoFocus
      />

      <Input
        label="Nama Pemilik *"
        value={form.namaOwner}
        onChange={(e) => handleChangeForm("namaOwner", e.target.value)}
        placeholder="Nama lengkap Anda"
        error={errors.namaOwner}
        disabled={loading}
      />

      <Input
        label="Alamat Toko"
        value={form.alamat}
        onChange={(e) => handleChangeForm("alamat", e.target.value)}
        placeholder="Opsional"
        disabled={loading}
      />

      <div className="pt-2 border-t border-pos-gray-100">
        <Input
          label="PIN Login (6 digit) *"
          type="text"
          inputMode="numeric"
          value={form.pin}
          onChange={(e) =>
            handleChangeForm("pin", e.target.value.replace(/[^\d]/g, "").slice(0, 6))
          }
          placeholder="Contoh: 123456"
          error={errors.pin}
          helperText="Untuk login. Ingat baik-baik!"
          disabled={loading}
        />
      </div>

      <Input
        label="Konfirmasi PIN *"
        type="text"
        inputMode="numeric"
        value={form.konfirmasiPin}
        onChange={(e) =>
          handleChangeForm(
            "konfirmasiPin",
            e.target.value.replace(/[^\d]/g, "").slice(0, 6)
          )
        }
        placeholder="Ulangi PIN"
        error={errors.konfirmasiPin}
        disabled={loading}
      />

      <div className="pt-2">
        <Button type="submit" loading={loading} fullWidth size="lg">
          Selesaikan Pendaftaran
        </Button>

        <p className="text-11 text-pos-gray-500 text-center mt-3">
          Setelah daftar, kamu dapat trial gratis 30 hari.
          <br />
          Tanpa kartu kredit, tanpa biaya tersembunyi.
        </p>
      </div>
    </form>
  )
}