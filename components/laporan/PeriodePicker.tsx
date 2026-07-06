"use client"

import { cn } from "@/lib/utils"
import type { Periode } from "@/hooks/useLaporan"

interface Props {
  aktif: Periode
  onChange: (periode: Periode) => void
}

const options: Array<{ key: Periode; label: string }> = [
  { key: "hari-ini", label: "Hari Ini" },
  { key: "kemarin", label: "Kemarin" },
  { key: "7-hari", label: "7 Hari" },
  { key: "30-hari", label: "30 Hari" },
]

export function PeriodePicker({ aktif, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {options.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(
            "px-4 py-2 rounded-full text-13 font-medium whitespace-nowrap transition-colors",
            aktif === opt.key
              ? "bg-pos-primary-800 text-white"
              : "bg-pos-gray-100 text-pos-gray-700 hover:bg-pos-gray-200"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}