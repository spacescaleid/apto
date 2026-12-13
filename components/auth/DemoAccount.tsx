"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, KeyRound, Loader2, Phone } from "lucide-react"

interface DemoAccount {
  telepon: string
  pin: string
  label: string
}

export function DemoAccount({ account }: { account: DemoAccount }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleCoba = async () => {
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telepon: account.telepon,
          pin: account.pin,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal masuk dengan akun contoh")
        setLoading(false)
        return
      }

      router.push("/kasir")
      router.refresh()
    } catch {
      setError("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-pos-gray-200 bg-pos-gray-50 p-4">
      <p className="text-11 font-semibold uppercase tracking-wider text-pos-gray-500 mb-3">
        Akun contoh
      </p>

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-pos-gray-500">
            <Phone className="w-3.5 h-3.5" />
            Nomor
          </span>
          <span className="font-mono font-semibold text-pos-gray-900">
            {account.telepon}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-pos-gray-500">
            <KeyRound className="w-3.5 h-3.5" />
            PIN
          </span>
          <span className="font-mono font-semibold tracking-widest text-pos-gray-900">
            {account.pin}
          </span>
        </div>
      </div>

      {error && (
        <p className="text-xs text-pos-red-600 mt-3">{error}</p>
      )}

      <button
        type="button"
        onClick={handleCoba}
        disabled={loading}
        className="mt-3 w-full h-11 rounded-xl bg-pos-primary-800 hover:bg-pos-primary-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Memasukkan...
          </>
        ) : (
          <>
            Coba {account.label}
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  )
}
