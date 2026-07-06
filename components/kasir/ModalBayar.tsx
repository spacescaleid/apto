"use client"

import { useState, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useKasirStore } from "@/store/kasirStore"
import { formatRupiah, parseNumberID } from "@/lib/utils"
import { Modal, Button, showToast } from "@/components/ui"
import { Check, Users, ChevronDown } from "lucide-react"
import { ModalPilihPelanggan } from "./ModalPilihPelanggan"
import type { MetodeBayar } from "@/types"
import type { PelangganListItem } from "@/hooks/usePelanggan"

interface Props {
  open: boolean
  onClose: () => void
}

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000, 100000]

type ModePembayaran = "LANGSUNG" | "HUTANG"

export function ModalBayar({ open, onClose }: Props) {
  const [mode, setMode] = useState<ModePembayaran>("LANGSUNG")
  const [metode, setMetode] = useState<MetodeBayar>("TUNAI")
  const [dibayarStr, setDibayarStr] = useState("")
  const [pelanggan, setPelanggan] = useState<PelangganListItem | null>(null)
  const [showPilihPelanggan, setShowPilihPelanggan] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selesai, setSelesai] = useState(false)
  const [kembalianAkhir, setKembalianAkhir] = useState(0)
  const [sebagaiHutangAkhir, setSebagaiHutangAkhir] = useState(false)

  const { items, getTotal, kosongkanKeranjang } = useKasirStore()
  const router = useRouter()

  const total = getTotal()
  const dibayar = parseNumberID(dibayarStr)
  const kembalian = Math.max(0, dibayar - total)
  const isHutang = mode === "HUTANG"
  const bisaBayar =
    isHutang ? !!pelanggan : metode !== "TUNAI" || dibayar >= total

  const quickAmounts = useMemo(() => {
    const uangPas = total
    const rounded = QUICK_AMOUNTS.filter((a) => a >= total)
    return [uangPas, ...rounded]
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .slice(0, 6)
  }, [total])

  const resetState = useCallback(() => {
    setMode("LANGSUNG")
    setMetode("TUNAI")
    setDibayarStr("")
    setPelanggan(null)
    setSelesai(false)
    setKembalianAkhir(0)
    setSebagaiHutangAkhir(false)
  }, [])

  const handleBayar = useCallback(async () => {
    if (!bisaBayar || items.length === 0) return

    setLoading(true)

    try {
      const res = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            produkId: i.produkId,
            namaProduk: i.nama,
            hargaSatuan: i.harga,
            hargaModal: i.hargaModal,
            jumlah: i.jumlah,
            subtotal: i.subtotal,
          })),
          subtotal: total,
          diskon: 0,
          total,
          metodeBayar: metode,
          dibayar: isHutang ? 0 : (metode === "TUNAI" ? dibayar : total),
          kembalian: isHutang ? 0 : (metode === "TUNAI" ? kembalian : 0),
          pelangganId: pelanggan?.id,
          sebagaiHutang: isHutang,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        showToast.error(data.error || "Gagal memproses transaksi")
        setLoading(false)
        return
      }

      setKembalianAkhir(!isHutang && metode === "TUNAI" ? kembalian : 0)
      setSebagaiHutangAkhir(isHutang)
      setSelesai(true)

      setTimeout(() => {
        kosongkanKeranjang()
        resetState()
        onClose()
        router.refresh()
      }, 2500)
    } catch {
      showToast.error("Gagal terhubung ke server")
      setLoading(false)
    }
  }, [
    bisaBayar,
    items,
    total,
    metode,
    dibayar,
    kembalian,
    isHutang,
    pelanggan,
    kosongkanKeranjang,
    onClose,
    router,
    resetState,
  ])

  const handleClose = () => {
    if (loading) return
    resetState()
    onClose()
  }

  // Tampilan sukses
  if (selesai) {
    return (
      <Modal open={open} onClose={() => {}} showCloseButton={false} size="sm">
        <div className="p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-pos-green-100 flex items-center justify-center mx-auto mb-5 animate-pop">
            <Check className="w-10 h-10 text-pos-green-700" strokeWidth={3} />
          </div>

          <h2 className="text-xl font-bold text-pos-gray-900 mb-2">
            {sebagaiHutangAkhir ? "Hutang Dicatat" : "Transaksi Berhasil"}
          </h2>

          {sebagaiHutangAkhir && pelanggan && (
            <p className="text-sm text-pos-gray-600">
              {formatRupiah(total)} untuk <strong>{pelanggan.nama}</strong>
            </p>
          )}

          {kembalianAkhir > 0 && (
            <div className="mt-5 p-4 bg-pos-green-50 rounded-xl">
              <p className="text-xs text-pos-green-700 mb-1 uppercase tracking-wider font-medium">
                Kembalian
              </p>
              <p className="text-3xl font-bold text-pos-green-700 tabular-nums font-mono">
                {formatRupiah(kembalianAkhir)}
              </p>
            </div>
          )}

          <p className="text-xs text-pos-gray-500 mt-4">Menutup otomatis...</p>
        </div>
      </Modal>
    )
  }

  return (
    <>
      <Modal open={open} onClose={handleClose} title="Pembayaran" size="md">
        <div className="p-5 space-y-5">
          {/* Total */}
          <div className="text-center py-2">
            <p className="text-13 text-pos-gray-500 mb-1">Total Belanja</p>
            <p className="text-3xl font-bold text-pos-gray-900 tabular-nums font-mono">
              {formatRupiah(total)}
            </p>
          </div>

          {/* Mode: Langsung vs Hutang */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-pos-gray-100 rounded-xl">
            <button
              onClick={() => setMode("LANGSUNG")}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === "LANGSUNG"
                  ? "bg-white text-pos-gray-900 shadow-sm"
                  : "text-pos-gray-500"
              }`}
            >
              Bayar Langsung
            </button>
            <button
              onClick={() => setMode("HUTANG")}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === "HUTANG"
                  ? "bg-white text-pos-gray-900 shadow-sm"
                  : "text-pos-gray-500"
              }`}
            >
              Catat Hutang
            </button>
          </div>

          {/* Mode HUTANG */}
          {isHutang && (
            <div>
              <p className="text-xs font-semibold text-pos-gray-700 uppercase tracking-wider mb-2">
                Pilih Pelanggan
              </p>
              <button
                onClick={() => setShowPilihPelanggan(true)}
                className="w-full flex items-center justify-between p-4 border-2 border-pos-gray-300 hover:border-pos-primary-800 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pos-primary-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-pos-primary-800" />
                  </div>
                  <div className="text-left">
                    {pelanggan ? (
                      <>
                        <p className="font-medium text-sm text-pos-gray-900">
                          {pelanggan.nama}
                        </p>
                        {pelanggan.totalHutang > 0 && (
                          <p className="text-xs text-pos-amber-700">
                            Hutang lama: {formatRupiah(pelanggan.totalHutang)}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-pos-gray-500">
                        Pilih atau tambah pelanggan
                      </p>
                    )}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-pos-gray-400" />
              </button>
            </div>
          )}

          {/* Mode LANGSUNG */}
          {!isHutang && (
            <>
              {/* Metode */}
              <div>
                <p className="text-xs font-semibold text-pos-gray-700 uppercase tracking-wider mb-2">
                  Metode Pembayaran
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["TUNAI", "QRIS", "TRANSFER"] as MetodeBayar[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMetode(m)
                        if (m !== "TUNAI") setDibayarStr(String(total))
                        else setDibayarStr("")
                      }}
                      className={`py-3 rounded-xl text-sm font-medium transition-colors ${
                        metode === m
                          ? "bg-pos-primary-800 text-white"
                          : "bg-pos-gray-100 text-pos-gray-700 hover:bg-pos-gray-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Uang (khusus TUNAI) */}
              {metode === "TUNAI" && (
                <div>
                  <p className="text-xs font-semibold text-pos-gray-700 uppercase tracking-wider mb-2">
                    Uang Diterima
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dibayarStr}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d]/g, "")
                      setDibayarStr(val)
                    }}
                    className="w-full h-14 rounded-xl border border-pos-gray-300 px-4 text-center text-2xl font-bold text-pos-gray-900 font-mono tabular-nums focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
                    placeholder="0"
                    autoFocus
                  />

                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {quickAmounts.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setDibayarStr(String(amount))}
                        className={`py-2 rounded-lg text-13 font-medium transition-colors ${
                          dibayar === amount
                            ? "bg-pos-primary-50 text-pos-primary-800 border-2 border-pos-primary-800"
                            : "bg-pos-gray-50 text-pos-gray-700 hover:bg-pos-gray-100 border-2 border-transparent"
                        }`}
                      >
                        {amount === total ? "Pas" : formatRupiah(amount)}
                      </button>
                    ))}
                  </div>

                  {dibayar >= total && dibayar > 0 && (
                    <div className="mt-4 p-3 bg-pos-green-50 rounded-xl text-center">
                      <p className="text-xs text-pos-green-700 mb-1 font-medium">
                        Kembalian
                      </p>
                      <p className="text-2xl font-bold text-pos-green-700 tabular-nums font-mono">
                        {formatRupiah(kembalian)}
                      </p>
                    </div>
                  )}

                  {dibayar > 0 && dibayar < total && (
                    <p className="text-13 text-pos-red-600 text-center mt-3">
                      Uang kurang {formatRupiah(total - dibayar)}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {/* Tombol Proses */}
          <Button
            onClick={handleBayar}
            disabled={!bisaBayar}
            loading={loading}
            variant={isHutang ? "primary" : "success"}
            size="lg"
            fullWidth
          >
            {isHutang ? "Catat Sebagai Hutang" : "Proses Pembayaran"}
          </Button>
        </div>
      </Modal>

      <ModalPilihPelanggan
        open={showPilihPelanggan}
        onClose={() => setShowPilihPelanggan(false)}
        onSelect={(p) => {
          setPelanggan(p)
          setShowPilihPelanggan(false)
        }}
      />
    </>
  )
}