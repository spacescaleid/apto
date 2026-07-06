"use client"

import { InfoToko } from "./InfoToko"
import { KelolaKasir } from "./KelolaKasir"
import { KelolaKategori } from "./KelolaKategori"
import { InfoLisensi } from "./InfoLisensi"
import { PengaturanWa } from "./PengaturanWa"

interface Props {
  currentUserId: string
}

export function PengaturanView({ currentUserId }: Props) {
  return (
    <div className="h-full flex flex-col">
      <div className="px-4 md:px-6 py-4 border-b border-pos-gray-200 bg-white shrink-0">
        <h1 className="text-xl font-bold text-pos-gray-900">Pengaturan</h1>
        <p className="text-sm text-pos-gray-500 mt-0.5">
          Kelola toko, kasir, dan langganan
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-w-3xl w-full mx-auto">
        <InfoToko />
        <PengaturanWa />
        <KelolaKasir currentUserId={currentUserId} />
        <KelolaKategori />
        <InfoLisensi />

        <div className="text-center py-6 text-xs text-pos-gray-400 space-y-1">
          <p>Apto v0.1.0 · Aplikasi Toko</p>
          <p>© 2026 Apto</p>
        </div>
      </div>
    </div>
  )
}