"use client"

import { useState } from "react"
import { Modal, Skeleton, Badge } from "@/components/ui"
import { usePelangganDetail } from "@/hooks/usePelanggan"
import { formatRupiah } from "@/lib/utils"
import { ModalBayarHutang } from "./ModalBayarHutang"
import type { HutangDetail } from "@/hooks/usePelanggan"

function formatTanggalWaktu(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString("id-ID") + " " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
}

interface Props {
  open: boolean
  onClose: () => void
  pelangganId: string | null
}

export function ModalDetailHutang({ open, onClose, pelangganId }: Props) {
  const [bayarHutang, setBayarHutang] = useState<HutangDetail | null>(null)
  const { data, isLoading } = usePelangganDetail(pelangganId)
  const pelanggan = data?.pelanggan

  return (
    <>
      <Modal open={open} onClose={onClose} title="Detail Hutang" size="lg">
        {isLoading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : pelanggan ? (
          <div className="max-h-[75vh] flex flex-col">
            <div className="p-5 bg-pos-amber-50 border-b border-pos-amber-200 shrink-0">
              <p className="font-semibold text-pos-gray-900">{pelanggan.nama}</p>
              {pelanggan.telepon && (
                <p className="text-xs text-pos-gray-600 mt-0.5">
                  {pelanggan.telepon}
                </p>
              )}
              <div className="mt-3">
                <p className="text-11 text-pos-amber-700 font-medium uppercase tracking-wider">
                  Total Hutang
                </p>
                <p className="text-2xl font-bold text-pos-amber-700 tabular-nums font-mono">
                  {formatRupiah(pelanggan.totalHutang)}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {pelanggan.hutang.length === 0 ? (
                <div className="p-8 text-center text-pos-gray-500 text-sm">
                  Belum ada riwayat hutang
                </div>
              ) : (
                pelanggan.hutang.map((h) => (
                  <div
                    key={h.id}
                    className="p-4 border-b border-pos-gray-100 last:border-0"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-xs text-pos-gray-500">
                          {h.transaksi.nomorStruk}
                        </p>
                        <p className="text-xs text-pos-gray-500 mt-0.5">
                          {formatTanggalWaktu(h.createdAt)}
                        </p>
                      </div>
                      <Badge
                        variant={h.status === "LUNAS" ? "aman" : "menipis"}
                      >
                        {h.status === "LUNAS" ? "Lunas" : "Belum Lunas"}
                      </Badge>
                    </div>

                    <div className="flex items-end justify-between mt-3">
                      <div className="space-y-0.5 text-xs">
                        <p className="text-pos-gray-500">
                          Jumlah:{" "}
                          <span className="text-pos-gray-900 font-medium font-mono">
                            {formatRupiah(h.jumlah)}
                          </span>
                        </p>
                        {h.dibayar > 0 && (
                          <p className="text-pos-gray-500">
                            Dibayar:{" "}
                            <span className="text-pos-green-700 font-medium font-mono">
                              {formatRupiah(h.dibayar)}
                            </span>
                          </p>
                        )}
                      </div>

                      {h.status === "BELUM_LUNAS" && (
                        <button
                          onClick={() => setBayarHutang(h)}
                          className="px-4 py-2 bg-pos-primary-800 hover:bg-pos-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          Bayar {formatRupiah(h.sisa)}
                        </button>
                      )}
                    </div>

                    {h.pembayaran.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-pos-gray-100">
                        <p className="text-11 text-pos-gray-500 uppercase tracking-wider mb-2 font-medium">
                          Riwayat Pembayaran
                        </p>
                        <div className="space-y-1.5">
                          {h.pembayaran.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between text-xs"
                            >
                              <span className="text-pos-gray-500">
                                {formatTanggalWaktu(p.createdAt)}
                              </span>
                              <span className="font-mono font-medium text-pos-green-700">
                                {formatRupiah(p.jumlah)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <ModalBayarHutang
        open={!!bayarHutang}
        onClose={() => setBayarHutang(null)}
        hutang={bayarHutang}
      />
    </>
  )
}