"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Clock, MessageCircle, Key } from "lucide-react"

export default function ExpiredPage() {
  const [kode, setKode] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [isError, setIsError] = useState(false)
  const router = useRouter()

  const handleActivate = async () => {
    if (kode.length !== 6) return

    setLoading(true)
    setMessage("")

    try {
      const res = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode }),
      })

      const data = await res.json()

      if (!res.ok) {
        setIsError(true)
        setMessage(data.error || "Kode tidak valid")
        setLoading(false)
        return
      }

      setIsError(false)
      setMessage(`✅ Berhasil! Aktif ${data.durasi} hari lagi.`)

      setTimeout(() => {
        router.push("/kasir")
        router.refresh()
      }, 1500)
    } catch {
      setIsError(true)
      setMessage("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-slate-400" />
        </div>

        <div className="text-center mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">
            Masa Berlaku Habis
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Masukkan 6-digit kode aktivasi untuk melanjutkan.
          </p>
        </div>

        {/* Chat WA */}
        <div className="bg-slate-800 rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageCircle className="w-4 h-4 text-green-400" />
            <p className="text-sm font-medium text-white">
              Belum punya kode?
            </p>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed mb-3">
            Chat WhatsApp untuk perpanjang. Kirim bukti transfer,
            kami balas kode dalam 5-15 menit.
          </p>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WA || "6281234567890"}?text=Halo, saya ingin perpanjang Apto`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Chat WhatsApp
          </a>
        </div>

        {/* Input Kode */}
        <div className="bg-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Key className="w-4 h-4 text-slate-400" />
            <p className="text-sm font-medium text-white">
              Kode Aktivasi (6 digit)
            </p>
          </div>

          <input
            type="text"
            inputMode="numeric"
            value={kode}
            onChange={(e) =>
              setKode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
            }
            placeholder="000000"
            disabled={loading}
            autoFocus
            className="w-full h-16 bg-slate-900 border border-slate-700 rounded-xl text-center text-3xl font-bold text-white font-mono tracking-[0.5em] focus:outline-none focus:border-blue-500"
          />

          {message && (
            <p
              className={`text-sm mt-3 text-center ${
                isError ? "text-red-400" : "text-green-400"
              }`}
            >
              {message}
            </p>
          )}

          <button
            onClick={handleActivate}
            disabled={kode.length !== 6 || loading}
            className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {loading ? "Memverifikasi..." : "Aktivasi Sekarang"}
          </button>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={handleLogout}
            className="text-slate-500 hover:text-slate-400 text-xs underline"
          >
            Keluar dari akun
          </button>
        </div>
      </div>
    </div>
  )
}