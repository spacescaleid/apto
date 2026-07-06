"use client"

import { useState, useEffect } from "react"
import {
  useWaSettings,
  useUpdateWaSettings,
  useTestWa,
  useKirimLaporanHarian,
} from "@/hooks/usePengaturan"
import { Card, Input, Button, Skeleton } from "@/components/ui"
import { MessageCircle, Send, FileText } from "lucide-react"

export function PengaturanWa() {
  const { data, isLoading } = useWaSettings()
  const updateMutation = useUpdateWaSettings()
  const testMutation = useTestWa()
  const laporanMutation = useKirimLaporanHarian()

  const [form, setForm] = useState({
    waNumber: "",
    waNotifAktif: true,
    waLaporanHarian: true,
    waAlertStok: true,
    waJamLaporan: "21:00",
  })

  const [edited, setEdited] = useState(false)

  useEffect(() => {
    if (data?.settings) {
      setForm({
        waNumber: data.settings.waNumber || "",
        waNotifAktif: data.settings.waNotifAktif,
        waLaporanHarian: data.settings.waLaporanHarian,
        waAlertStok: data.settings.waAlertStok,
        waJamLaporan: data.settings.waJamLaporan,
      })
    }
  }, [data])

  const handleChange = <K extends keyof typeof form>(
    field: K,
    value: (typeof form)[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setEdited(true)
  }

  const handleSave = () => {
    updateMutation.mutate(
      {
        waNumber: form.waNumber.trim() || null,
        waNotifAktif: form.waNotifAktif,
        waLaporanHarian: form.waLaporanHarian,
        waAlertStok: form.waAlertStok,
        waJamLaporan: form.waJamLaporan,
      },
      {
        onSuccess: () => setEdited(false),
      }
    )
  }

  if (isLoading) {
    return (
      <Card>
        <Skeleton className="h-40 w-full" />
      </Card>
    )
  }

  const hasNumber = form.waNumber.trim().length > 0

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-4 h-4 text-pos-green-700" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Notifikasi WhatsApp
        </h2>
      </div>

      <div className="space-y-4">
        {/* Nomor WA */}
        <Input
          label="Nomor WhatsApp Owner"
          type="tel"
          inputMode="tel"
          value={form.waNumber}
          onChange={(e) => handleChange("waNumber", e.target.value)}
          placeholder="08123456789"
          helperText="Notifikasi akan dikirim ke nomor ini"
        />

        {/* Toggle Master */}
        <div className="flex items-center justify-between py-3 border-t border-pos-gray-100">
          <div>
            <p className="text-sm font-medium text-pos-gray-900">
              Aktifkan Notifikasi
            </p>
            <p className="text-11 text-pos-gray-500 mt-0.5">
              Master switch untuk semua notifikasi WA
            </p>
          </div>
          <ToggleSwitch
            checked={form.waNotifAktif}
            onChange={(v) => handleChange("waNotifAktif", v)}
          />
        </div>

        {form.waNotifAktif && (
          <>
            {/* Laporan Harian */}
            <div className="flex items-center justify-between py-3 border-t border-pos-gray-100">
              <div className="flex-1">
                <p className="text-sm font-medium text-pos-gray-900">
                  📊 Laporan Harian
                </p>
                <p className="text-11 text-pos-gray-500 mt-0.5">
                  Ringkasan penjualan setiap jam {form.waJamLaporan}
                </p>
              </div>
              <ToggleSwitch
                checked={form.waLaporanHarian}
                onChange={(v) => handleChange("waLaporanHarian", v)}
              />
            </div>

            {/* Alert Stok */}
            <div className="flex items-center justify-between py-3 border-t border-pos-gray-100">
              <div className="flex-1">
                <p className="text-sm font-medium text-pos-gray-900">
                  ⚠️ Alert Stok Menipis / Habis
                </p>
                <p className="text-11 text-pos-gray-500 mt-0.5">
                  Notif real-time saat produk mau habis
                </p>
              </div>
              <ToggleSwitch
                checked={form.waAlertStok}
                onChange={(v) => handleChange("waAlertStok", v)}
              />
            </div>
          </>
        )}

        {/* Save Button */}
        {edited && (
          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (data?.settings) {
                  setForm({
                    waNumber: data.settings.waNumber || "",
                    waNotifAktif: data.settings.waNotifAktif,
                    waLaporanHarian: data.settings.waLaporanHarian,
                    waAlertStok: data.settings.waAlertStok,
                    waJamLaporan: data.settings.waJamLaporan,
                  })
                  setEdited(false)
                }
              }}
              disabled={updateMutation.isPending}
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              loading={updateMutation.isPending}
              fullWidth
            >
              Simpan Pengaturan
            </Button>
          </div>
        )}

        {/* Action Buttons */}
        {hasNumber && !edited && (
          <div className="pt-3 border-t border-pos-gray-100 space-y-2">
            <Button
              variant="secondary"
              onClick={() => testMutation.mutate()}
              loading={testMutation.isPending}
              fullWidth
            >
              <Send className="w-4 h-4" />
              Kirim Test Pesan
            </Button>

            <Button
              variant="secondary"
              onClick={() => laporanMutation.mutate()}
              loading={laporanMutation.isPending}
              fullWidth
            >
              <FileText className="w-4 h-4" />
              Kirim Laporan Sekarang
            </Button>
          </div>
        )}

        {!hasNumber && (
          <div className="p-3 bg-pos-amber-50 border border-pos-amber-200 rounded-xl">
            <p className="text-13 text-pos-amber-700">
              💡 Isi nomor WhatsApp untuk mengaktifkan notifikasi otomatis.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}

// Toggle Switch Component
function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        checked ? "bg-pos-primary-800" : "bg-pos-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  )
}