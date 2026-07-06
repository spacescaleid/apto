"use client"

import { useState, useMemo } from "react"
import { Search, Users } from "lucide-react"
import { usePelanggan } from "@/hooks/usePelanggan"
import { useDebounce } from "@/hooks/useDebounce"
import { formatRupiah, formatRelatif } from "@/lib/utils"
import { EmptyState, Skeleton, Card } from "@/components/ui"
import { ModalDetailHutang } from "./ModalDetailHutang"

export function HutangView() {
  const [search, setSearch] = useState("")
  const [pelangganDetailId, setPelangganDetailId] = useState<string | null>(null)

  const debouncedSearch = useDebounce(search, 200)
  const { data, isLoading } = usePelanggan()

  const pelangganDenganHutang = useMemo(() => {
    return (data?.pelanggan || []).filter((p) => p.totalHutang > 0)
  }, [data])

  const filtered = useMemo(() => {
    if (!debouncedSearch) return pelangganDenganHutang
    return pelangganDenganHutang.filter((p) =>
      p.nama.toLowerCase().includes(debouncedSearch.toLowerCase())
    )
  }, [pelangganDenganHutang, debouncedSearch])

  const totalPiutang = useMemo(
    () => pelangganDenganHutang.reduce((sum, p) => sum + p.totalHutang, 0),
    [pelangganDenganHutang]
  )

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 md:px-6 py-4 border-b border-pos-gray-200 bg-white shrink-0">
        <h1 className="text-xl font-bold text-pos-gray-900 mb-3">
          Hutang Pelanggan
        </h1>

        <Card className="!bg-pos-amber-50 !border-pos-amber-200 mb-3">
          <p className="text-xs text-pos-amber-700 font-medium uppercase tracking-wider mb-1">
            Total Piutang
          </p>
          <p className="text-2xl font-bold text-pos-amber-700 tabular-nums font-mono">
            {formatRupiah(totalPiutang)}
          </p>
          <p className="text-xs text-pos-amber-700 mt-1">
            {pelangganDenganHutang.length} pelanggan berhutang
          </p>
        </Card>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pos-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white pl-10 pr-4 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="w-12 h-12" />}
            title={
              debouncedSearch
                ? "Pelanggan tidak ditemukan"
                : "Belum ada hutang"
            }
            description={
              debouncedSearch
                ? undefined
                : "Semua pelanggan sudah lunas atau belum ada hutang. Catat hutang saat proses pembayaran."
            }
          />
        ) : (
          <div className="bg-white">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setPelangganDetailId(p.id)}
                className="w-full text-left p-4 border-b border-pos-gray-100 last:border-0 hover:bg-pos-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-pos-gray-900 truncate">
                      {p.nama}
                    </p>
                    {p.telepon && (
                      <p className="text-xs text-pos-gray-500 mt-0.5">
                        {p.telepon}
                      </p>
                    )}
                    <p className="text-xs text-pos-gray-500 mt-1">
                      {p.jumlahHutangAktif} transaksi hutang · Sejak{" "}
                      {formatRelatif(p.createdAt)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-11 text-pos-amber-700 font-medium uppercase">
                      Hutang
                    </p>
                    <p className="text-lg font-bold text-pos-amber-700 tabular-nums font-mono">
                      {formatRupiah(p.totalHutang)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <ModalDetailHutang
        open={!!pelangganDetailId}
        onClose={() => setPelangganDetailId(null)}
        pelangganId={pelangganDetailId}
      />
    </div>
  )
}