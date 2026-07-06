"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  X,
  ExternalLink,
  AlertTriangle,
} from "lucide-react"

interface Pembayaran {
  id: string
  jumlah: number
  status: string
  bankTujuan: string | null
  jumlahTransfer: number | null
  namaPengirim: string | null
  tanggalTransfer: string | null
  buktiTransfer: string | null
  catatanKlien: string | null
  rejectReason: string | null
  kode: string | null
  createdAt: string
  approvedAt: string | null
  toko: {
    id: string
    nama: string
    telepon: string | null
  }
}

export function PembayaranPanel() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"PENDING_REVIEW" | "ALL">("PENDING_REVIEW")
  const [selected, setSelected] = useState<Pembayaran | null>(null)
  const [action, setAction] = useState<"approve" | "reject" | null>(null)
  const [processing, setProcessing] = useState(false)
  const [rejectReason, setRejectReason] = useState("")

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/pembayaran?status=${filter}`)
      if (res.ok) {
        const data = await res.json()
        setPembayaran(data.pembayaran)
      }
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n)

  const formatDateTime = (d: string) =>
    new Date(d).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })

  const handleAction = async () => {
    if (!selected || !action) return

    setProcessing(true)

    try {
      const res = await fetch(`/api/admin/pembayaran/${selected.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          durasi: action === "approve" ? 30 : undefined,
          rejectReason: action === "reject" ? rejectReason : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.error || "Gagal proses")
        setProcessing(false)
        return
      }

      if (action === "approve") {
        alert(
          `✅ Berhasil approve!\n\nKode aktivasi: ${data.kode}\n\nKode sudah otomatis dikirim ke WA klien.`
        )
      } else {
        alert("Pembayaran ditolak. Klien akan dapat notifikasi WA.")
      }

      setSelected(null)
      setAction(null)
      setRejectReason("")
      fetchData()
    } catch {
      alert("Gagal terhubung")
    } finally {
      setProcessing(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-11 font-medium bg-amber-900/50 text-amber-300">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        )
      case "DIKONFIRMASI":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-11 font-medium bg-green-900/50 text-green-300">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        )
      case "DIGUNAKAN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-11 font-medium bg-blue-900/50 text-blue-300">
            <CheckCircle className="w-3 h-3" />
            Digunakan
          </span>
        )
      case "DITOLAK":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
            <XCircle className="w-3 h-3" />
            Ditolak
          </span>
        )
      default:
        return null
    }
  }

  const pendingCount = pembayaran.filter(
    (p) => p.status === "PENDING_REVIEW"
  ).length

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/admin"
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-white">Pembayaran Langganan</h1>
            <p className="text-xs text-slate-400">
              Verifikasi bukti transfer klien
            </p>
          </div>
          <button
            onClick={fetchData}
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Filter Tabs */}
        <div className="flex gap-2 bg-slate-800 p-1 rounded-lg">
          <button
            onClick={() => setFilter("PENDING_REVIEW")}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              filter === "PENDING_REVIEW"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Perlu Verifikasi
            {pendingCount > 0 && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full text-11 bg-amber-500 text-white">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setFilter("ALL")}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              filter === "ALL"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Semua Riwayat
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            Memuat...
          </div>
        ) : pembayaran.length === 0 ? (
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-12 text-center">
            <CheckCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">
              {filter === "PENDING_REVIEW"
                ? "Tidak ada pembayaran yang perlu diverifikasi"
                : "Belum ada pembayaran"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pembayaran.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelected(p)}
                className="bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 p-4 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-semibold text-white">{p.toko.nama}</p>
                      {getStatusBadge(p.status)}
                    </div>
                    <p className="text-xs text-slate-400">
                      📱 {p.toko.telepon || "—"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white">
                      {formatRupiah(p.jumlahTransfer || p.jumlah)}
                    </p>
                    <p className="text-11 text-slate-500 mt-0.5">
                      {formatDateTime(p.createdAt)}
                    </p>
                  </div>
                </div>

                {p.bankTujuan && (
                  <div className="text-xs text-slate-400 space-y-0.5 pt-2 border-t border-slate-700">
                    <p>
                      🏦 {p.bankTujuan} · 👤 {p.namaPengirim}
                    </p>
                    {p.tanggalTransfer && (
                      <p>
                        📅 Transfer:{" "}
                        {new Date(p.tanggalTransfer).toLocaleDateString(
                          "id-ID"
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Detail */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
            <div className="flex items-center justify-between p-4 border-b border-slate-700 sticky top-0 bg-slate-800">
              <div>
                <h3 className="font-semibold text-white">
                  Detail Pembayaran
                </h3>
                <p className="text-xs text-slate-400">{selected.toko.nama}</p>
              </div>
              <button
                onClick={() => {
                  if (!processing) {
                    setSelected(null)
                    setAction(null)
                    setRejectReason("")
                  }
                }}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <InfoField label="Bank Tujuan" value={selected.bankTujuan} />
                <InfoField
                  label="Jumlah"
                  value={
                    selected.jumlahTransfer
                      ? formatRupiah(selected.jumlahTransfer)
                      : "—"
                  }
                />
                <InfoField
                  label="Nama Pengirim"
                  value={selected.namaPengirim}
                />
                <InfoField
                  label="Tanggal Transfer"
                  value={
                    selected.tanggalTransfer
                      ? new Date(selected.tanggalTransfer).toLocaleDateString(
                          "id-ID"
                        )
                      : "—"
                  }
                />
                <InfoField
                  label="Telepon Toko"
                  value={selected.toko.telepon}
                />
                <InfoField
                  label="Waktu Submit"
                  value={formatDateTime(selected.createdAt)}
                />
              </div>

              {selected.catatanKlien && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Catatan Klien</p>
                  <div className="p-3 bg-slate-900 rounded-lg text-sm text-slate-300">
                    {selected.catatanKlien}
                  </div>
                </div>
              )}

              {selected.buktiTransfer && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-slate-500">Bukti Transfer</p>
                    <a
                      href={selected.buktiTransfer}
                      target="_blank"
                      rel="noopener"
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      Buka di tab baru <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <img
                    src={selected.buktiTransfer}
                    alt="Bukti Transfer"
                    className="w-full max-h-96 object-contain rounded-lg border border-slate-700 bg-white"
                  />
                </div>
              )}

              {selected.status === "DIKONFIRMASI" && selected.kode && (
                <div className="p-4 bg-green-900/20 border border-green-800 rounded-lg text-center">
                  <p className="text-xs text-green-300 mb-1">Kode Aktivasi</p>
                  <p className="text-3xl font-bold text-white font-mono tracking-widest">
                    {selected.kode}
                  </p>
                </div>
              )}

              {selected.status === "DITOLAK" && selected.rejectReason && (
                <div className="p-3 bg-red-900/20 border border-red-800 rounded-lg">
                  <p className="text-xs text-red-300 mb-1">Alasan Penolakan</p>
                  <p className="text-sm text-white">{selected.rejectReason}</p>
                </div>
              )}

              {/* Action buttons */}
              {selected.status === "PENDING_REVIEW" && (
                <>
                  {action === "reject" ? (
                    <div className="space-y-3 pt-3 border-t border-slate-700">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                          Alasan Penolakan *
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Contoh: Bukti transfer tidak jelas, jumlah tidak sesuai, dll"
                          rows={3}
                          className="w-full rounded-lg bg-slate-900 border border-slate-700 px-4 py-2 text-sm text-white focus:outline-none focus:border-red-500 resize-none"
                          disabled={processing}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAction(null)}
                          disabled={processing}
                          className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          onClick={handleAction}
                          disabled={processing || !rejectReason.trim()}
                          className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
                        >
                          {processing ? "Memproses..." : "Konfirmasi Tolak"}
                        </button>
                      </div>
                    </div>
                  ) : action === "approve" ? (
                    <div className="pt-3 border-t border-slate-700 space-y-3">
                      <div className="p-3 bg-blue-900/20 border border-blue-800 rounded-lg text-sm text-blue-200">
                        <AlertTriangle className="w-4 h-4 inline mr-1" />
                        Kode aktivasi akan otomatis dibuat dan dikirim ke WA
                        klien.
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAction(null)}
                          disabled={processing}
                          className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          onClick={handleAction}
                          disabled={processing}
                          className="flex-1 py-2.5 rounded-lg bg-green-600 hover:bg-green-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
                        >
                          {processing ? "Memproses..." : "Konfirmasi Approve"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-3 border-t border-slate-700">
                      <button
                        onClick={() => setAction("reject")}
                        className="flex-1 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
                      >
                        <XCircle className="w-4 h-4 inline mr-1" />
                        Tolak
                      </button>
                      <button
                        onClick={() => setAction("approve")}
                        className="flex-1 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-colors"
                      >
                        <CheckCircle className="w-4 h-4 inline mr-1" />
                        Approve & Kirim Kode
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoField({
  label,
  value,
}: {
  label: string
  value: string | null | undefined
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm text-white font-medium mt-0.5 break-words">
        {value || "—"}
      </p>
    </div>
  )
}