"use client"

import { cn } from "@/lib/utils"

interface Kategori {
  id: string
  nama: string
}

interface Props {
  kategoris: Kategori[]
  aktif: string | null
  onChange: (kategori: string | null) => void
}

export function KategoriFilter({ kategoris, aktif, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      <button
        onClick={() => onChange(null)}
        className={cn(
          "px-3.5 py-1.5 rounded-full text-13 font-medium whitespace-nowrap transition-colors",
          !aktif
            ? "bg-pos-primary-800 text-white"
            : "bg-pos-gray-100 text-pos-gray-700 hover:bg-pos-gray-200"
        )}
      >
        Semua
      </button>

      {kategoris.map((k) => (
        <button
          key={k.id}
          onClick={() => onChange(k.nama)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-13 font-medium whitespace-nowrap transition-colors",
            aktif === k.nama
              ? "bg-pos-primary-800 text-white"
              : "bg-pos-gray-100 text-pos-gray-700 hover:bg-pos-gray-200"
          )}
        >
          {k.nama}
        </button>
      ))}
    </div>
  )
}
