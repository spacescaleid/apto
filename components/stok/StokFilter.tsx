"use client"

import { cn } from "@/lib/utils"

type Filter = "semua" | "aman" | "menipis" | "habis"

interface Props {
  aktif: Filter
  onChange: (filter: Filter) => void
  jumlah: {
    semua: number
    menipis: number
    habis: number
  }
}

export function StokFilter({ aktif, onChange, jumlah }: Props) {
  const filters = [
    { key: "semua" as const, label: "Semua", count: jumlah.semua },
    { key: "menipis" as const, label: "Menipis", count: jumlah.menipis },
    { key: "habis" as const, label: "Habis", count: jumlah.habis },
  ]

  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {filters.map((f) => (
        <button
          key={f.key}
          onClick={() => onChange(f.key)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-13 font-medium whitespace-nowrap transition-colors flex items-center gap-1.5",
            aktif === f.key
              ? "bg-pos-primary-800 text-white"
              : "bg-pos-gray-100 text-pos-gray-700 hover:bg-pos-gray-200"
          )}
        >
          {f.label}
          {f.count > 0 && (
            <span
              className={cn(
                "px-1.5 rounded-full text-11 font-bold",
                aktif === f.key
                  ? "bg-white/20 text-white"
                  : f.key === "menipis"
                    ? "bg-pos-amber-100 text-pos-amber-700"
                    : f.key === "habis"
                      ? "bg-pos-red-100 text-pos-red-700"
                      : "bg-pos-gray-200 text-pos-gray-700"
              )}
            >
              {f.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}