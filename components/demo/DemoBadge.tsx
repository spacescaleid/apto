"use client"

import { useEffect, useState } from "react"
import { RotateCcw, FlaskConical } from "lucide-react"
import { DEMO_EVENT, hasSandboxData, isDemoMode, resetSandbox } from "@/lib/demo/store"

// Banner penanda bahwa perubahan hanya tersimpan di browser ini, plus tombol
// reset. Tampil hanya pada sesi demo.
export function DemoBadge() {
  const [demo, setDemo] = useState(false)
  const [adaData, setAdaData] = useState(false)

  useEffect(() => {
    const periksa = () => {
      setDemo(isDemoMode())
      setAdaData(hasSandboxData())
    }

    periksa()
    window.addEventListener(DEMO_EVENT, periksa)
    return () => window.removeEventListener(DEMO_EVENT, periksa)
  }, [])

  if (!demo) return null

  return (
    <div className="shrink-0 flex items-center justify-between gap-3 px-4 md:px-6 py-2 bg-pos-amber-50 border-b border-pos-amber-200">
      <p className="flex items-center gap-2 text-xs text-pos-amber-700">
        <FlaskConical className="w-3.5 h-3.5 shrink-0" />
        <span>
          Mode demo. Perubahan ({adaData ? "ada" : "belum ada"}) hanya tersimpan
          di browser ini, tidak mengubah data showcase.
        </span>
      </p>

      <button
        type="button"
        onClick={() => {
          resetSandbox()
          window.location.reload()
        }}
        disabled={!adaData}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-11 font-semibold text-pos-amber-800 bg-pos-amber-100 hover:bg-pos-amber-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        <RotateCcw className="w-3 h-3" />
        Reset demo
      </button>
    </div>
  )
}
