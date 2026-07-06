"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Button } from "@/components/ui"
import { PinInput } from "./PinInput"
import { Numpad } from "./Numpad"

export function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<"telepon" | "pin">("telepon")
  const [telepon, setTelepon] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleNextStep = () => {
    if (telepon.length < 10) {
      setError("Nomor telepon minimal 10 digit")
      return
    }
    setError("")
    setStep("pin")
  }

  const handleLogin = async (pinValue: string) => {
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telepon, pin: pinValue }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Login gagal")
        setPin("")
        setLoading(false)
        return
      }

      router.push("/kasir")
      router.refresh()
    } catch {
      setError("Gagal terhubung ke server")
      setPin("")
      setLoading(false)
    }
  }

  const handleDigit = (digit: string) => {
    if (pin.length >= 6 || loading) return
    const newPin = pin + digit
    setPin(newPin)
    setError("")

    if (newPin.length === 6) {
      handleLogin(newPin)
    }
  }

  const handleDelete = () => {
    if (loading) return
    setPin((prev) => prev.slice(0, -1))
    setError("")
  }

  if (step === "telepon") {
    return (
      <div className="space-y-4">
        <Input
          label="Nomor WhatsApp Toko"
          type="tel"
          inputMode="numeric"
          value={telepon}
          onChange={(e) => {
            setTelepon(e.target.value.replace(/[^\d]/g, ""))
            setError("")
          }}
          onKeyDown={(e) => e.key === "Enter" && handleNextStep()}
          placeholder="081234567890"
          error={error}
          autoFocus
        />

        <Button
          onClick={handleNextStep}
          disabled={telepon.length < 10}
          fullWidth
          size="lg"
        >
          Lanjut
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm text-pos-gray-500 mb-1">Nomor Toko</p>
        <p className="font-semibold text-pos-gray-900">{telepon}</p>
        <button
          type="button"
          onClick={() => {
            setStep("telepon")
            setPin("")
            setError("")
          }}
          className="text-xs text-pos-primary-800 hover:underline mt-1"
        >
          Ganti nomor
        </button>
      </div>

      <div>
        <p className="text-sm text-pos-gray-500 text-center mb-3">
          Masukkan PIN 6 digit
        </p>
        <PinInput value={pin} error={!!error} />
        {error && (
          <p className="text-center text-sm text-pos-red-600 mt-4">{error}</p>
        )}
      </div>

      <Numpad
        onDigit={handleDigit}
        onDelete={handleDelete}
        disabled={loading}
      />

      {loading && (
        <div className="text-center text-sm text-pos-gray-500">
          Memverifikasi...
        </div>
      )}
    </div>
  )
}