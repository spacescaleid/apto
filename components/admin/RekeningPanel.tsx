"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  CreditCard,
  AlertTriangle,
} from "lucide-react"

interface Rekening {
  id: string
  bank: string
  nomor: string
  atasNama: string
  catatan: string | null
  aktif: boolean
  urutan: number
  createdAt: string
}

export function RekeningPanel() {
  const [rekening, setRekening] = useState<Rekening[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editData, setEditData] = useState<Rekening | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Rekening | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/rekening")
      if (res.ok) {
        const data = await res.json()
        setRekening(data.rekening)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/rekening/${id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setDeleteConfirm(null)
        fetchData()
      } else {
        alert("Gagal hapus")
      }
    } catch {
      alert("Gagal terhubung")
    }
  }

  const handleToggleAktif = async (rek: Rekening) => {
    try {
      const res = await fetch(`/api/admin/rekening/${rek.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aktif: !rek.aktif }),
      })
      if (res.ok) fetchData()
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/admin"
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-white">Kelola Rekening</h1>
            <p className="text-xs text-slate-400">
              Rekening untuk terima pembayaran klien
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-white">
                Daftar Rekening ({rekening.length})
              </h2>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              Memuat...
            </div>
          ) : rekening.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm mb-4">
                Belum ada rekening
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="text-sm text-blue-400 hover:text-blue-300 underline"
              >
                Tambah rekening pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {rekening.map((r) => (
                <div key={r.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-white">{r.bank}</p>
                        {!r.aktif && (
                          <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-mono text-slate-300 tracking-wider">
                        {r.nomor}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        a/n {r.atasNama}
                      </p>
                      {r.catatan && (
                        <p className="text-11 text-slate-500 mt-1">
                          📌 {r.catatan}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleAktif(r)}
                        className={`px-2 py-1 rounded text-11 font-medium transition-colors ${
                          r.aktif
                            ? "bg-slate-700 text-slate-300 hover:bg-slate-600"
                            : "bg-green-900/50 text-green-300 hover:bg-green-900"
                        }`}
                      >
                        {r.aktif ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        onClick={() => setEditData(r)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(r)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Form Modal */}
      {(showForm || editData) && (
        <FormModal
          editData={editData}
          onClose={() => {
            setShowForm(false)
            setEditData(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditData(null)
            fetchData()
          }}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-slate-800 rounded-2xl max-w-sm w-full p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-900/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-semibold text-white">Hapus Rekening?</h3>
            </div>
            <p className="text-sm text-slate-400 mb-5">
              Rekening <strong className="text-white">{deleteConfirm.bank}</strong>{" "}
              ({deleteConfirm.nomor}) akan dihapus permanen.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FormModal({
  editData,
  onClose,
  onSuccess,
}: {
  editData: Rekening | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [form, setForm] = useState({
    bank: editData?.bank || "",
    nomor: editData?.nomor || "",
    atasNama: editData?.atasNama || "",
    catatan: editData?.catatan || "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const bankOptions = [
    "BCA",
    "BRI",
    "BNI",
    "Mandiri",
    "BSI",
    "CIMB Niaga",
    "Danamon",
    "Jenius",
    "SeaBank",
    "GoPay",
    "OVO",
    "DANA",
    "ShopeePay",
  ]

  const handleSubmit = async () => {
    if (!form.bank || !form.nomor || !form.atasNama) {
      setError("Lengkapi semua field wajib")
      return
    }

    setLoading(true)
    setError("")

    try {
      const url = editData
        ? `/api/admin/rekening/${editData.id}`
        : "/api/admin/rekening"

      const res = await fetch(url, {
        method: editData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal simpan")
        setLoading(false)
        return
      }

      onSuccess()
    } catch {
      setError("Gagal terhubung")
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="font-semibold text-white">
            {editData ? "Edit Rekening" : "Tambah Rekening"}
          </h3>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Bank / E-Wallet *
            </label>
            <select
              value={form.bank}
              onChange={(e) => setForm({ ...form, bank: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              disabled={loading}
            >
              <option value="">Pilih bank...</option>
              {bankOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value="LAINNYA">Lainnya (isi manual)</option>
            </select>
            {form.bank === "LAINNYA" && (
              <input
                type="text"
                placeholder="Nama bank"
                onChange={(e) => setForm({ ...form, bank: e.target.value })}
                className="w-full h-11 mt-2 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
                disabled={loading}
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Nomor Rekening / HP *
            </label>
            <input
              type="text"
              value={form.nomor}
              onChange={(e) => setForm({ ...form, nomor: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="1234567890"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Atas Nama *
            </label>
            <input
              type="text"
              value={form.atasNama}
              onChange={(e) => setForm({ ...form, atasNama: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Nama lengkap sesuai buku tabungan"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Catatan (opsional)
            </label>
            <input
              type="text"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Contoh: Rekening utama"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-800 rounded-lg">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !form.bank || !form.nomor || !form.atasNama}
              className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}