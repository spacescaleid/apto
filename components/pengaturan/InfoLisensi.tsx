"use client"

import { useState } from "react"
import { useToko } from "@/hooks/usePengaturan"
import Link from "next/link"
import {
  Card,
  Badge,
  Skeleton,
  Button,
  Modal,
  showToast,
} from "@/components/ui"
import { formatTanggal } from "@/lib/utils"
import { Key, CreditCard } from "lucide-react"
import { useRouter } from "next/navigation"

const statusMap = {
  TRIAL: { label: "Trial Gratis", variant: "trial" as const },
  AKTIF: { label: "Berlangganan Aktif", variant: "aktif" as const },
  GRACE_PERIOD: { label: "Grace Period", variant: "grace" as const },
  SUSPENDED: { label: "Terkunci", variant: "locked" as const },
  CHURNED: { label: "Berhenti", variant: "locked" as const },
}

export function InfoLisensi() {
  const { data, isLoading, refetch } = useToko()
  const [showActivate, setShowActivate] = useState(false)
  const [kode, setKode] = useState("")
  const [activating, setActivating] = useState(false)
  const router = useRouter()

  const handleActivate = async () => {
    if (kode.length !== 6) return

    setActivating(true)

    try {
      const res = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode }),
      })

      const result = await res.json()

      if (!res.ok) {
        showToast.error(result.error || "Aktivasi gagal")
        setActivating(false)
        return
      }

      showToast.success(`Berhasil! ${result.message}`)
      setShowActivate(false)
      setKode("")
      refetch()
      router.refresh()
    } catch {
      showToast.error("Gagal terhubung")
    } finally {
      setActivating(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <Skeleton className="h-32 w-full" />
      </Card>
    )
  }

  if (!data) return null

  const { toko } = data
  const status = statusMap[toko.tipeAkses]
  const isNearExpiry = toko.sisaHari <= 5 && toko.sisaHari > 0
  const isExpired = toko.sisaHari <= 0

  return (
    <>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-pos-primary-800" />
            <h2 className="font-semibold text-sm text-pos-gray-900">
              Status Langganan
            </h2>
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowActivate(true)}
          >
            Aktivasi Kode
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant={status.variant}>{status.label}</Badge>
            {toko.tipeAkses === "TRIAL" && (
              <span className="text-xs text-pos-gray-500">30 hari gratis</span>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-pos-gray-100">
              <span className="text-pos-gray-500">Terdaftar</span>
              <span className="text-pos-gray-900 font-medium">
                {formatTanggal(toko.tanggalDaftar)}
              </span>
            </div>

            <div className="flex justify-between py-2 border-b border-pos-gray-100">
              <span className="text-pos-gray-500">Berlaku Sampai</span>
              <span className="text-pos-gray-900 font-medium">
                {formatTanggal(toko.jatuhTempo)}
              </span>
            </div>

            <div className="flex justify-between py-2">
              <span className="text-pos-gray-500">Sisa Waktu</span>
              <span
                className={`font-bold ${
                  isExpired
                    ? "text-pos-red-600"
                    : isNearExpiry
                      ? "text-pos-amber-700"
                      : "text-pos-green-700"
                }`}
              >
                {isExpired
                  ? `Berakhir ${Math.abs(toko.sisaHari)} hari lalu`
                  : `${toko.sisaHari} hari lagi`}
              </span>
            </div>
          </div>

          {isNearExpiry && (
            <div className="p-3 bg-pos-amber-50 border border-pos-amber-200 rounded-xl">
              <p className="text-13 text-pos-amber-700">
                Masa {toko.tipeAkses === "TRIAL" ? "trial" : "langganan"} akan
                berakhir dalam {toko.sisaHari} hari. Segera perpanjang.
              </p>
            </div>
          )}

          {isExpired && (
            <div className="p-3 bg-pos-red-50 border border-pos-red-200 rounded-xl">
              <p className="text-13 text-pos-red-700 font-medium">
                Masa berlaku sudah habis. Segera perpanjang untuk melanjutkan.
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-pos-gray-100">
            <Link href="/bayar" className="block">
              <Button variant="primary" fullWidth>
                <CreditCard className="w-4 h-4" />
                Perpanjang Langganan (Rp 50.000)
              </Button>
            </Link>
            <p className="text-11 text-center text-pos-gray-500 mt-2">
              Transfer manual, upload bukti, verifikasi 5-15 menit
            </p>
          </div>
        </div>
      </Card>

      <Modal
        open={showActivate}
        onClose={() => {
          if (!activating) {
            setShowActivate(false)
            setKode("")
          }
        }}
        title="Aktivasi Kode"
        size="sm"
      >
        <div className="p-5 space-y-4">
          <p className="text-sm text-pos-gray-600 text-center">
            Masukkan kode 6-digit yang kamu terima dari WhatsApp.
          </p>

          <input
            type="text"
            inputMode="numeric"
            value={kode}
            onChange={(e) =>
              setKode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
            }
            placeholder="000000"
            disabled={activating}
            autoFocus
            className="w-full h-16 rounded-xl border-2 border-pos-gray-300 text-center text-3xl font-bold text-pos-gray-900 font-mono tracking-[0.5em] focus:outline-none focus:border-pos-primary-800"
          />

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setShowActivate(false)
                setKode("")
              }}
              disabled={activating}
              fullWidth
            >
              Batal
            </Button>
            <Button
              onClick={handleActivate}
              disabled={kode.length !== 6}
              loading={activating}
              fullWidth
            >
              Aktivasi
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}