"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Card, Button, Input, showToast } from "@/components/ui"
import {
  Copy,
  Check,
  Upload,
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react"

interface Rekening {
  id: string
  bank: string
  nomor: string
  atasNama: string
  catatan: string | null
}

interface Pembayaran {
  id: string
  jumlah: number
  status: string
  bankTujuan: string | null
  jumlahTransfer: number | null
  namaPengirim: string | null
  tanggalTransfer: string | null
  buktiTransfer: string | null
  rejectReason: string | null
  kode: string | null
  createdAt: string
  approvedAt: string | null
}

const HARGA_LANGGANAN = 50000

export function BayarLanggananView() {
  const router = useRouter()
  const [rekening, setRekening] = useState<Rekening[]>([])
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    bankTujuan: "",
    jumlahTransfer: HARGA_LANGGANAN.toString(),
    tanggalTransfer: new Date().toISOString().split("T")[0],
    namaPengirim: "",
    catatanKlien: "",
  })
  const [buktiFile, setBuktiFile] = useState<File | null>(null)
  const [buktiPreview, setBuktiPreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [rekRes, payRes] = await Promise.all([
        fetch("/api/rekening"),
        fetch("/api/pembayaran"),
      ])

      if (rekRes.ok) {
        const data = await rekRes.json()
        setRekening(data.rekening)
        if (data.rekening.length > 0) {
          setForm((prev) => ({ ...prev, bankTujuan: data.rekening[0].bank }))
        }
      }

      if (payRes.ok) {
        const data = await payRes.json()
        setPembayaran(data.pembayaran)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n)

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    showToast.success("Tersalin!")
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      showToast.error("Ukuran gambar maksimal 5MB")
      return
    }

    if (!file.type.startsWith("image/")) {
      showToast.error("Hanya file gambar yang diperbolehkan")
      return
    }

    setBuktiFile(file)

    const reader = new FileReader()
    reader.onloadend = () => {
      setBuktiPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async () => {
    if (!form.bankTujuan || !form.namaPengirim || !form.jumlahTransfer) {
      showToast.error("Lengkapi semua field")
      return
    }

    if (!buktiFile) {
      showToast.error("Upload bukti transfer dulu")
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch("/api/pembayaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankTujuan: form.bankTujuan,
          jumlahTransfer: parseInt(form.jumlahTransfer),
          tanggalTransfer: form.tanggalTransfer,
          namaPengirim: form.namaPengirim,
          catatanKlien: form.catatanKlien || undefined,
          buktiTransferBase64: buktiPreview,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        showToast.error(data.error || "Gagal submit")
        setSubmitting(false)
        return
      }

      showToast.success(
        "Bukti pembayaran terkirim! Admin akan verifikasi dalam beberapa menit."
      )
      setShowForm(false)
      setForm({
        bankTujuan: rekening[0]?.bank || "",
        jumlahTransfer: HARGA_LANGGANAN.toString(),
        tanggalTransfer: new Date().toISOString().split("T")[0],
        namaPengirim: "",
        catatanKlien: "",
      })
      setBuktiFile(null)
      setBuktiPreview(null)
      fetchData()
    } catch {
      showToast.error("Gagal terhubung ke server")
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
            <Clock className="w-3 h-3" />
            Menunggu Verifikasi
          </span>
        )
      case "DIKONFIRMASI":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <CheckCircle className="w-3 h-3" />
            Kode Aktif
          </span>
        )
      case "DIGUNAKAN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            <CheckCircle className="w-3 h-3" />
            Sudah Diaktifkan
          </span>
        )
      case "DITOLAK":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
            <XCircle className="w-3 h-3" />
            Ditolak
          </span>
        )
      default:
        return null
    }
  }

  const pendingReview = pembayaran.find((p) => p.status === "PENDING_REVIEW")
  const dikonfirmasi = pembayaran.find(
    (p) => p.status === "DIKONFIRMASI" && p.kode
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-pos-gray-50 flex items-center justify-center">
        <p className="text-pos-gray-500 text-sm">Memuat...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-pos-gray-50">
      <header className="bg-white border-b border-pos-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.push("/pengaturan")}
            className="p-2 rounded-lg hover:bg-pos-gray-100 text-pos-gray-500"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-bold text-pos-gray-900">Bayar Langganan</h1>
            <p className="text-xs text-pos-gray-500">
              Perpanjang masa aktif Apto
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Kode Aktif */}
        {dikonfirmasi && (
          <Card className="!bg-green-50 !border-green-200">
            <div className="text-center py-2">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-green-800 mb-1">
                Kode Aktivasi Siap!
              </p>
              <p className="text-xs text-green-700 mb-3">
                Klik kode di bawah untuk copy, lalu aktifkan di Pengaturan
              </p>
              <button
                onClick={() =>
                  dikonfirmasi.kode && handleCopy(dikonfirmasi.kode, "kode")
                }
                className="text-3xl font-bold text-green-800 font-mono tracking-widest bg-white px-6 py-3 rounded-xl border-2 border-green-500 hover:bg-green-50 transition-colors"
              >
                {dikonfirmasi.kode}
              </button>
              <Button
                variant="success"
                onClick={() => router.push("/pengaturan")}
                fullWidth
                className="mt-4"
              >
                Aktivasi Sekarang
              </Button>
            </div>
          </Card>
        )}

        {/* Pending Review */}
        {pendingReview && (
          <Card className="!bg-amber-50 !border-amber-200">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-800 mb-1">
                  Pembayaran Sedang Diverifikasi
                </p>
                <p className="text-xs text-amber-700 mb-2">
                  Admin akan cek bukti transfer kamu dalam beberapa menit.
                  Setelah dikonfirmasi, kode aktivasi akan dikirim ke WhatsApp.
                </p>
                <div className="text-xs text-amber-700 space-y-0.5 mt-2">
                  <p>💰 Rp {pendingReview.jumlahTransfer?.toLocaleString("id-ID")}</p>
                  <p>🏦 {pendingReview.bankTujuan}</p>
                  <p>👤 {pendingReview.namaPengirim}</p>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Info Harga */}
        {!pendingReview && !dikonfirmasi && (
          <Card>
            <div className="text-center py-4">
              <p className="text-sm text-pos-gray-500 mb-2">
                Biaya Langganan Bulanan
              </p>
              <p className="text-4xl font-bold text-pos-primary-800 tabular-nums font-mono">
                {formatRupiah(HARGA_LANGGANAN)}
              </p>
              <p className="text-xs text-pos-gray-500 mt-2">
                Aktif 30 hari setelah pembayaran dikonfirmasi
              </p>
            </div>
          </Card>
        )}

        {/* Form Upload */}
        {showForm ? (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-pos-gray-900">
                Upload Bukti Transfer
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-xs text-pos-gray-500 hover:text-pos-gray-700"
              >
                Batal
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
                  Bank Tujuan Transfer *
                </label>
                <select
                  value={form.bankTujuan}
                  onChange={(e) =>
                    setForm({ ...form, bankTujuan: e.target.value })
                  }
                  className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white px-4 text-sm focus:outline-none focus:border-pos-primary-800"
                >
                  {rekening.map((r) => (
                    <option key={r.id} value={r.bank}>
                      {r.bank} — {r.nomor}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Jumlah Transfer *"
                type="number"
                inputMode="numeric"
                value={form.jumlahTransfer}
                onChange={(e) =>
                  setForm({ ...form, jumlahTransfer: e.target.value })
                }
                helperText={`Standar: ${formatRupiah(HARGA_LANGGANAN)}`}
              />

              <Input
                label="Tanggal Transfer *"
                type="date"
                value={form.tanggalTransfer}
                onChange={(e) =>
                  setForm({ ...form, tanggalTransfer: e.target.value })
                }
              />

              <Input
                label="Nama Pengirim *"
                value={form.namaPengirim}
                onChange={(e) =>
                  setForm({ ...form, namaPengirim: e.target.value })
                }
                placeholder="Nama di rekening pengirim"
              />

              <div>
                <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
                  Catatan (opsional)
                </label>
                <textarea
                  value={form.catatanKlien}
                  onChange={(e) =>
                    setForm({ ...form, catatanKlien: e.target.value })
                  }
                  rows={2}
                  className="w-full rounded-xl border border-pos-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-pos-primary-800 resize-none"
                  placeholder="Contoh: transfer dari BCA A/N Budi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
                  Bukti Transfer (screenshot) *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="bukti-upload"
                />
                <label
                  htmlFor="bukti-upload"
                  className="w-full block cursor-pointer"
                >
                  <div className="border-2 border-dashed border-pos-gray-300 rounded-xl p-6 text-center hover:border-pos-primary-800 hover:bg-pos-primary-50/30 transition-colors">
                    {buktiPreview ? (
                      <div>
                        <img
                          src={buktiPreview}
                          alt="Preview"
                          className="max-h-48 mx-auto rounded-lg mb-2"
                        />
                        <p className="text-xs text-pos-gray-500">
                          Klik untuk ganti gambar
                        </p>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-8 h-8 text-pos-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-pos-gray-600 font-medium">
                          Klik untuk upload bukti transfer
                        </p>
                        <p className="text-xs text-pos-gray-500 mt-1">
                          Maks 5MB · JPG/PNG
                        </p>
                      </div>
                    )}
                  </div>
                </label>
              </div>

              <Button
                onClick={handleSubmit}
                loading={submitting}
                disabled={
                  !form.namaPengirim ||
                  !form.jumlahTransfer ||
                  !buktiFile
                }
                fullWidth
                size="lg"
              >
                Kirim Bukti Pembayaran
              </Button>
            </div>
          </Card>
        ) : !pendingReview && !dikonfirmasi ? (
          <>
            {/* Info Rekening */}
            {rekening.length === 0 ? (
              <Card>
                <div className="text-center py-6">
                  <AlertCircle className="w-8 h-8 text-pos-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-pos-gray-500">
                    Belum ada rekening tujuan. Hubungi admin.
                  </p>
                </div>
              </Card>
            ) : (
              <>
                <div>
                  <p className="text-sm font-medium text-pos-gray-700 mb-3 px-1">
                    Pilih rekening tujuan transfer:
                  </p>
                  <div className="space-y-2">
                    {rekening.map((r) => (
                      <Card key={r.id}>
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-bold text-pos-primary-800">
                              {r.bank}
                            </p>
                            <p className="text-xs text-pos-gray-500">
                              {r.atasNama}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleCopy(r.nomor, `nomor-${r.id}`)}
                          className="w-full flex items-center justify-between p-3 bg-pos-gray-50 hover:bg-pos-gray-100 rounded-lg transition-colors"
                        >
                          <span className="font-mono font-bold text-pos-gray-900 tracking-wider">
                            {r.nomor}
                          </span>
                          {copiedField === `nomor-${r.id}` ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-pos-gray-500" />
                          )}
                        </button>

                        {r.catatan && (
                          <p className="text-xs text-pos-gray-500 mt-2">
                            📌 {r.catatan}
                          </p>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>

                <Card className="!bg-blue-50 !border-blue-200">
                  <div className="text-xs text-blue-800 space-y-1.5">
                    <p className="font-semibold">💡 Cara Bayar:</p>
                    <ol className="list-decimal list-inside space-y-1 pl-1">
                      <li>Transfer {formatRupiah(HARGA_LANGGANAN)} ke salah satu rekening di atas</li>
                      <li>Screenshot bukti transfer</li>
                      <li>Klik tombol &quot;Upload Bukti&quot; di bawah</li>
                      <li>Isi form + upload screenshot</li>
                      <li>Admin akan verifikasi (biasanya 5-15 menit)</li>
                      <li>Kode aktivasi dikirim ke WhatsApp</li>
                    </ol>
                  </div>
                </Card>

                <Button
                  onClick={() => setShowForm(true)}
                  fullWidth
                  size="lg"
                >
                  <Upload className="w-4 h-4" />
                  Upload Bukti Transfer
                </Button>
              </>
            )}
          </>
        ) : null}

        {/* Riwayat Pembayaran */}
        {pembayaran.length > 0 && (
          <Card>
            <h2 className="font-semibold text-pos-gray-900 mb-3">
              Riwayat Pembayaran
            </h2>
            <div className="space-y-3 divide-y divide-pos-gray-100">
              {pembayaran.slice(0, 5).map((p) => (
                <div key={p.id} className="pt-3 first:pt-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-pos-gray-900">
                      {formatRupiah(p.jumlah)}
                    </p>
                    {getStatusBadge(p.status)}
                  </div>
                  <div className="text-xs text-pos-gray-500 space-y-0.5">
                    <p>
                      📅{" "}
                      {new Date(p.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    {p.bankTujuan && <p>🏦 {p.bankTujuan}</p>}
                    {p.namaPengirim && <p>👤 {p.namaPengirim}</p>}
                    {p.rejectReason && (
                      <p className="text-red-600 mt-1">
                        ❌ Ditolak: {p.rejectReason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>
    </div>
  )
}