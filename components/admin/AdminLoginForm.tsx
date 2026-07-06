"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

type Step = "username" | "otp"

export function AdminLoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>("username")
  const [username, setUsername] = useState("")
  const [kode, setKode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // Countdown untuk resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleRequestOtp = async () => {
    if (!username.trim()) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/admin/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal kirim OTP")
        setLoading(false)
        return
      }

      setStep("otp")
      setCountdown(60) // Bisa resend setelah 60 detik
    } catch {
      setError("Gagal terhubung ke server")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (kode.length !== 6) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/admin/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          kode,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "OTP salah")
        setKode("")
        setLoading(false)
        return
      }

      router.push("/admin")
      router.refresh()
    } catch {
      setError("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (countdown > 0) return
    setKode("")
    await handleRequestOtp()
  }

  const handleBack = () => {
    setStep("username")
    setKode("")
    setError("")
    setCountdown(0)
  }

  // === STEP 1: Input Username ===
  if (step === "username") {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setError("")
            }}
            onKeyDown={(e) => e.key === "Enter" && handleRequestOtp()}
            className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white focus:outline-none focus:border-blue-500"
            placeholder="username"
            autoFocus
            disabled={loading}
          />
          <p className="text-11 text-slate-500 mt-1.5">
            Kode OTP akan dikirim ke WhatsApp admin
          </p>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="button"
          onClick={handleRequestOtp}
          disabled={loading || !username.trim()}
          className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium transition-colors"
        >
          {loading ? "Mengirim OTP..." : "Kirim Kode OTP"}
        </button>
      </div>
    )
  }

  // === STEP 2: Input OTP ===
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleBack}
        disabled={loading}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Ganti username
      </button>

      <div className="text-center py-2">
        <p className="text-sm text-slate-400 mb-1">Kode OTP dikirim ke WA</p>
        <p className="text-white font-semibold">{username}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2 text-center">
          Masukkan 6-Digit Kode
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={kode}
          onChange={(e) => {
            const val = e.target.value.replace(/[^\d]/g, "").slice(0, 6)
            setKode(val)
            setError("")

            // Auto submit saat 6 digit
            if (val.length === 6) {
              setTimeout(() => {
                const btn = document.getElementById("verify-btn") as HTMLButtonElement
                btn?.click()
              }, 100)
            }
          }}
          className="w-full h-16 rounded-xl bg-slate-900 border-2 border-slate-700 text-center text-3xl font-bold text-white font-mono tracking-[0.5em] focus:outline-none focus:border-blue-500"
          placeholder="000000"
          autoFocus
          disabled={loading}
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 text-center">{error}</p>
      )}

      <button
        id="verify-btn"
        type="button"
        onClick={handleVerifyOtp}
        disabled={loading || kode.length !== 6}
        className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium transition-colors"
      >
        {loading ? "Memverifikasi..." : "Masuk"}
      </button>

      <div className="text-center pt-2">
        {countdown > 0 ? (
          <p className="text-xs text-slate-500">
            Kirim ulang kode dalam {countdown} detik
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={loading}
            className="text-xs text-blue-400 hover:text-blue-300 underline"
          >
            Kirim ulang kode OTP
          </button>
        )}
      </div>
    </div>
  )
}