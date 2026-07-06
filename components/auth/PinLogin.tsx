"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { PinInput } from "./PinInput"
import { Numpad } from "./Numpad"

const PIN_LENGTH = 6

export function PinLogin() {
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = useCallback(
    async (pinValue: string) => {
      setLoading(true)
      setError("")

      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: pinValue }),
        })

        const data = await res.json()

        if (!res.ok) {
          setError(data.error || "PIN salah")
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
    },
    [router]
  )

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= PIN_LENGTH || loading) return
      const newPin = pin + digit
      setPin(newPin)
      setError("")

      if (newPin.length === PIN_LENGTH) {
        handleSubmit(newPin)
      }
    },
    [pin, loading, handleSubmit]
  )

  const handleDelete = useCallback(() => {
    if (loading) return
    setPin((prev) => prev.slice(0, -1))
    setError("")
  }, [loading])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (loading) return
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key)
      } else if (e.key === "Backspace") {
        handleDelete()
      }
    }

    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [loading, handleDigit, handleDelete])

  return (
    <div className="space-y-8">
      <div>
        <PinInput value={pin} error={!!error} />
        {error && (
          <p className="text-center text-sm text-pos-red-600 mt-4">
            {error}
          </p>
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
