"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertTriangle,
} from "lucide-react"

interface Admin {
  id: string
  nama: string
  username: string
  nomorWA: string | null
  aktif: boolean
  createdAt: string
}

interface Props {
  currentAdminId: string
}

export function KelolaAdmin({ currentAdminId }: Props) {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [showTambah, setShowTambah] = useState(false)
  const [editAdmin, setEditAdmin] = useState<Admin | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Admin | null>(null)

  const fetchAdmins = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users")
      if (res.ok) {
        const data = await res.json()
        setAdmins(data.admins)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAdmins()
  }, [fetchAdmins])

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || "Gagal hapus")
        return
      }

      setDeleteConfirm(null)
      fetchAdmins()
    } catch {
      alert("Gagal terhubung ke server")
    }
  }

  return (
    <>
      <div className="bg-slate-800 rounded-xl border border-slate-700">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            <h2 className="font-semibold text-white">Kelola Admin</h2>
          </div>
          <button
            onClick={() => setShowTambah(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Tambah
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Memuat...
          </div>
        ) : admins.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Belum ada admin
          </div>
        ) : (
          <div className="divide-y divide-slate-700">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-white truncate">
                      {admin.nama}
                    </p>
                    {admin.id === currentAdminId && (
                      <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-blue-900/50 text-blue-300">
                        Anda
                      </span>
                    )}
                    {!admin.aktif && (
                      <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 space-y-0.5">
                    <p>@ {admin.username}</p>
                    {admin.nomorWA && <p>📱 {admin.nomorWA}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditAdmin(admin)}
                    className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {admin.id !== currentAdminId && (
                    <button
                      onClick={() => setDeleteConfirm(admin)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      {showTambah && (
        <ModalTambahAdmin
          onClose={() => setShowTambah(false)}
          onSuccess={() => {
            setShowTambah(false)
            fetchAdmins()
          }}
        />
      )}

      {/* Modal Edit */}
      {editAdmin && (
        <ModalEditAdmin
          admin={editAdmin}
          isCurrentUser={editAdmin.id === currentAdminId}
          onClose={() => setEditAdmin(null)}
          onSuccess={() => {
            setEditAdmin(null)
            fetchAdmins()
          }}
        />
      )}

      {/* Confirm Delete */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-slate-800 rounded-2xl max-w-sm w-full p-5 border border-slate-700">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-900/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-semibold text-white">Hapus Admin?</h3>
            </div>
            <p className="text-sm text-slate-400 mb-5">
              Admin <strong className="text-white">{deleteConfirm.nama}</strong> akan
              dihapus permanen. Aksi ini tidak bisa dibatalkan.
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
    </>
  )
}

// ============================================
// Modal Tambah Admin
// ============================================
function ModalTambahAdmin({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const [form, setForm] = useState({
    nama: "",
    username: "",
    password: "",
    nomorWA: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async () => {
    if (!form.nama || !form.username || !form.password) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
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
      setError("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="font-semibold text-white">Tambah Admin Baru</h3>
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
              Nama Lengkap *
            </label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Contoh: Budi Santoso"
              disabled={loading}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Username *
            </label>
            <input
              type="text"
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                })
              }
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="budi_admin"
              disabled={loading}
            />
            <p className="text-11 text-slate-500 mt-1">
              Huruf kecil, angka, underscore
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Password *
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Minimal 8 karakter"
              disabled={loading}
            />
            <p className="text-11 text-slate-500 mt-1">
              Untuk login panel admin
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={form.nomorWA}
              onChange={(e) =>
                setForm({ ...form, nomorWA: e.target.value.replace(/[^\d]/g, "") })
              }
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="081234567890 (opsional)"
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
              disabled={loading || !form.nama || !form.username || !form.password}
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

// ============================================
// Modal Edit Admin
// ============================================
function ModalEditAdmin({
  admin,
  isCurrentUser,
  onClose,
  onSuccess,
}: {
  admin: Admin
  isCurrentUser: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [form, setForm] = useState({
    nama: admin.nama,
    password: "",
    nomorWA: admin.nomorWA || "",
    aktif: admin.aktif,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async () => {
    setLoading(true)
    setError("")

    const payload: Record<string, unknown> = {
      nama: form.nama,
      aktif: form.aktif,
    }
    if (form.password) payload.password = form.password
    if (form.nomorWA) payload.nomorWA = form.nomorWA

    try {
      const res = await fetch(`/api/admin/users/${admin.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal update")
        setLoading(false)
        return
      }

      onSuccess()
    } catch {
      setError("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="font-semibold text-white">Edit Admin</h3>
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
              Username
            </label>
            <input
              type="text"
              value={admin.username}
              disabled
              className="w-full h-11 rounded-lg bg-slate-900/50 border border-slate-700 px-4 text-slate-500 text-sm cursor-not-allowed"
            />
            <p className="text-11 text-slate-500 mt-1">
              Username tidak bisa diubah
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Nama Lengkap *
            </label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Password Baru
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Kosongkan jika tidak diubah"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={form.nomorWA}
              onChange={(e) =>
                setForm({ ...form, nomorWA: e.target.value.replace(/[^\d]/g, "") })
              }
              className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
              disabled={loading}
            />
          </div>

          {!isCurrentUser && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-700">
              <div>
                <p className="text-sm font-medium text-white">Status Aktif</p>
                <p className="text-11 text-slate-500 mt-0.5">
                  Nonaktifkan untuk blokir login
                </p>
              </div>
              <button
                onClick={() => setForm({ ...form, aktif: !form.aktif })}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  form.aktif ? "bg-blue-600" : "bg-slate-600"
                }`}
                disabled={loading}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                    form.aktif ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>
          )}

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
              disabled={loading}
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