"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Users,
  ShoppingCart,
  Package,
  Phone,
  MapPin,
  Store,
  Key,
  Ban,
  CheckCircle,
  AlertTriangle,
  Clock,
  DollarSign,
} from "lucide-react"

interface User {
  id: string
  nama: string
  role: string
  aktif: boolean
  createdAt: string
}

interface RiwayatAktivasi {
  id: string
  jumlah: number
  kode: string | null
  digunakan: boolean
  digunakanAt: string | null
  createdAt: string
  catatan: string | null
}

interface TokoDetailData {
  id: string
  nama: string
  alamat: string | null
  telepon: string | null
  tipeAkses: string
  statusAktif: boolean
  tanggalDaftar: string
  jatuhTempo: string
  gracePeriodHari: number
  sisaHari: number
  totalRevenue: number
  counts: {
    produk: number
    kategori: number
    pelanggan: number
    transaksi: number
  }
  users: User[]
  riwayatAktivasi: RiwayatAktivasi[]
}

interface Props {
  tokoId: string
}

type ModalType =
  | "edit"
  | "extend"
  | "resetPin"
  | "toggleAktif"
  | "delete"
  | null

export function TokoDetail({ tokoId }: Props) {
  const router = useRouter()
  const [data, setData] = useState<TokoDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<ModalType>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/toko/${tokoId}`)
      if (res.ok) {
        const json = await res.json()
        setData(json.toko)
      }
    } finally {
      setLoading(false)
    }
  }, [tokoId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n)

  const formatTanggal = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })

  const formatDateTime = (d: string) =>
    new Date(d).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Memuat...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm mb-4">Toko tidak ditemukan</p>
          <Link
            href="/admin"
            className="text-blue-400 hover:text-blue-300 text-sm underline"
          >
            Kembali ke dashboard
          </Link>
        </div>
      </div>
    )
  }

  const isExpired = data.sisaHari < 0
  const isUrgent = data.sisaHari >= 0 && data.sisaHari <= 5

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/admin"
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-white truncate">{data.nama}</h1>
            <p className="text-xs text-slate-400">Detail toko</p>
          </div>
          {!data.statusAktif && (
            <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
              Nonaktif
            </span>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Status Card */}
        <div
          className={`rounded-xl border p-4 ${
            isExpired
              ? "bg-red-900/20 border-red-800"
              : isUrgent
                ? "bg-amber-900/20 border-amber-800"
                : "bg-slate-800 border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock
                className={`w-4 h-4 ${
                  isExpired
                    ? "text-red-400"
                    : isUrgent
                      ? "text-amber-400"
                      : "text-slate-400"
                }`}
              />
              <span className="text-sm font-medium text-white">
                Status Langganan
              </span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-11 font-medium ${
                isExpired
                  ? "bg-red-900/50 text-red-300"
                  : isUrgent
                    ? "bg-amber-900/50 text-amber-300"
                    : data.tipeAkses === "TRIAL"
                      ? "bg-blue-900/50 text-blue-300"
                      : "bg-green-900/50 text-green-300"
              }`}
            >
              {isExpired
                ? "Expired"
                : isUrgent
                  ? `Urgent ${data.sisaHari}d`
                  : data.tipeAkses === "TRIAL"
                    ? "Trial"
                    : "Aktif"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-500">Berlaku sampai</p>
              <p className="text-white font-medium mt-0.5">
                {formatTanggal(data.jatuhTempo)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Sisa waktu</p>
              <p
                className={`font-bold mt-0.5 ${
                  isExpired
                    ? "text-red-400"
                    : isUrgent
                      ? "text-amber-400"
                      : "text-green-400"
                }`}
              >
                {isExpired
                  ? `Lewat ${Math.abs(data.sisaHari)} hari`
                  : `${data.sisaHari} hari lagi`}
              </p>
            </div>
          </div>

          <button
            onClick={() => setModal("extend")}
            className="w-full mt-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
          >
            Perpanjang Manual
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatBox
            icon={<ShoppingCart className="w-4 h-4" />}
            label="Transaksi"
            value={data.counts.transaksi.toString()}
          />
          <StatBox
            icon={<DollarSign className="w-4 h-4" />}
            label="Revenue"
            value={formatRupiah(data.totalRevenue)}
            small
          />
          <StatBox
            icon={<Package className="w-4 h-4" />}
            label="Produk"
            value={data.counts.produk.toString()}
          />
          <StatBox
            icon={<Users className="w-4 h-4" />}
            label="Pelanggan"
            value={data.counts.pelanggan.toString()}
          />
        </div>

        {/* Info Toko */}
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-white">Informasi Toko</h2>
            </div>
            <button
              onClick={() => setModal("edit")}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
              title="Edit"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <InfoRow
              icon={<Store className="w-4 h-4" />}
              label="Nama Toko"
              value={data.nama}
            />
            <InfoRow
              icon={<Phone className="w-4 h-4" />}
              label="Nomor Telepon"
              value={data.telepon || "—"}
            />
            <InfoRow
              icon={<MapPin className="w-4 h-4" />}
              label="Alamat"
              value={data.alamat || "—"}
            />
            <InfoRow
              icon={<Calendar className="w-4 h-4" />}
              label="Terdaftar Sejak"
              value={formatTanggal(data.tanggalDaftar)}
            />
          </div>
        </div>

        {/* User List */}
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-white">
                Pengguna ({data.users.length})
              </h2>
            </div>
            <button
              onClick={() => setModal("resetPin")}
              className="text-xs text-blue-400 hover:text-blue-300 underline"
            >
              Reset PIN Owner
            </button>
          </div>
          <div className="divide-y divide-slate-700">
            {data.users.map((u) => (
              <div
                key={u.id}
                className="p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-white">{u.nama}</p>
                  <p className="text-11 text-slate-400 mt-0.5">
                    {u.role === "OWNER" ? "Pemilik" : "Kasir"} · Sejak{" "}
                    {formatTanggal(u.createdAt)}
                  </p>
                </div>
                {!u.aktif && (
                  <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
                    Nonaktif
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Riwayat Aktivasi */}
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center gap-2">
            <Key className="w-4 h-4 text-slate-400" />
            <h2 className="font-semibold text-white">Riwayat Aktivasi</h2>
          </div>
          {data.riwayatAktivasi.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">
              Belum ada aktivasi
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {data.riwayatAktivasi.map((r) => (
                <div key={r.id} className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-white tracking-widest">
                        {r.kode || "—"}
                      </span>
                      {r.digunakan ? (
                        <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-green-900/50 text-green-300">
                          Dipakai
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-slate-700 text-slate-300">
                          Belum dipakai
                        </span>
                      )}
                    </div>
                    <span className="text-11 text-slate-500">
                      {formatRupiah(r.jumlah)}
                    </span>
                  </div>
                  <p className="text-11 text-slate-500">
                    Dibuat {formatDateTime(r.createdAt)}
                    {r.digunakanAt &&
                      ` · Dipakai ${formatDateTime(r.digunakanAt)}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger Zone */}
        <div className="bg-slate-800 rounded-xl border border-red-900/50">
          <div className="p-4 border-b border-red-900/30">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <h2 className="font-semibold text-red-400">Zona Bahaya</h2>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  {data.statusAktif ? "Nonaktifkan Toko" : "Aktifkan Toko"}
                </p>
                <p className="text-11 text-slate-500 mt-0.5">
                  {data.statusAktif
                    ? "Toko tidak bisa login sampai diaktifkan"
                    : "Toko bisa login kembali"}
                </p>
              </div>
              <button
                onClick={() => setModal("toggleAktif")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  data.statusAktif
                    ? "bg-amber-600 hover:bg-amber-500 text-white"
                    : "bg-green-600 hover:bg-green-500 text-white"
                }`}
              >
                {data.statusAktif ? (
                  <>
                    <Ban className="w-4 h-4 inline mr-1" />
                    Nonaktifkan
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 inline mr-1" />
                    Aktifkan
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-700">
              <div>
                <p className="text-sm font-medium text-white">Hapus Toko</p>
                <p className="text-11 text-slate-500 mt-0.5">
                  Semua data akan hilang permanen
                </p>
              </div>
              <button
                onClick={() => setModal("delete")}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4 inline mr-1" />
                Hapus
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {modal === "edit" && (
        <ModalEditToko
          data={data}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null)
            fetchData()
          }}
        />
      )}

      {modal === "extend" && (
        <ModalExtend
          tokoId={data.id}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null)
            fetchData()
          }}
        />
      )}

      {modal === "resetPin" && (
        <ModalResetPin
          tokoId={data.id}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null)
          }}
        />
      )}

      {modal === "toggleAktif" && (
        <ModalConfirm
          title={data.statusAktif ? "Nonaktifkan Toko?" : "Aktifkan Toko?"}
          message={
            data.statusAktif
              ? `Toko "${data.nama}" tidak bisa login sampai diaktifkan lagi.`
              : `Toko "${data.nama}" bisa login kembali dan menggunakan aplikasi.`
          }
          confirmText={data.statusAktif ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
          danger={data.statusAktif}
          onClose={() => setModal(null)}
          onConfirm={async () => {
            const res = await fetch(`/api/admin/toko/${data.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ statusAktif: !data.statusAktif }),
            })
            if (res.ok) {
              setModal(null)
              fetchData()
            } else {
              const err = await res.json()
              alert(err.error || "Gagal update")
            }
          }}
        />
      )}

      {modal === "delete" && (
        <ModalConfirm
          title={`Hapus Toko "${data.nama}"?`}
          message={`Semua data toko akan dihapus permanen: ${data.counts.transaksi} transaksi, ${data.counts.produk} produk, ${data.counts.pelanggan} pelanggan. Aksi ini TIDAK BISA dibatalkan.`}
          confirmText="Ya, Hapus Permanen"
          danger
          onClose={() => setModal(null)}
          onConfirm={async () => {
            const res = await fetch(`/api/admin/toko/${data.id}`, {
              method: "DELETE",
            })
            if (res.ok) {
              router.push("/admin")
            } else {
              const err = await res.json()
              alert(err.error || "Gagal hapus")
            }
          }}
        />
      )}
    </div>
  )
}

// ============================================
// Helper Components
// ============================================

function StatBox({
  icon,
  label,
  value,
  small = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  small?: boolean
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-slate-400 mb-1">
        {icon}
        <p className="text-11">{label}</p>
      </div>
      <p
        className={`font-bold text-white ${small ? "text-sm" : "text-xl"} truncate`}
      >
        {value}
      </p>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-slate-500 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-11 text-slate-500">{label}</p>
        <p className="text-sm text-white mt-0.5 break-words">{value}</p>
      </div>
    </div>
  )
}

// ============================================
// Modal Edit Toko
// ============================================

function ModalEditToko({
  data,
  onClose,
  onSuccess,
}: {
  data: TokoDetailData
  onClose: () => void
  onSuccess: () => void
}) {
  const [form, setForm] = useState({
    nama: data.nama,
    telepon: data.telepon || "",
    alamat: data.alamat || "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async () => {
    setLoading(true)
    setError("")

    try {
      const res = await fetch(`/api/admin/toko/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Gagal update")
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
    <ModalWrapper title="Edit Info Toko" onClose={onClose} loading={loading}>
      <div className="space-y-4">
        <ModalInput
          label="Nama Toko *"
          value={form.nama}
          onChange={(v) => setForm({ ...form, nama: v })}
          disabled={loading}
        />
        <ModalInput
          label="Nomor Telepon *"
          type="tel"
          value={form.telepon}
          onChange={(v) => setForm({ ...form, telepon: v.replace(/[^\d]/g, "") })}
          disabled={loading}
        />
        <ModalInput
          label="Alamat"
          value={form.alamat}
          onChange={(v) => setForm({ ...form, alamat: v })}
          disabled={loading}
        />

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
            disabled={loading || !form.nama || !form.telepon}
            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  )
}

// ============================================
// Modal Extend Manual
// ============================================

function ModalExtend({
  tokoId,
  onClose,
  onSuccess,
}: {
  tokoId: string
  onClose: () => void
  onSuccess: () => void
}) {
  const [durasi, setDurasi] = useState<number>(30)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const presets = [7, 30, 90, 365]

  const handleSubmit = async () => {
    if (durasi <= 0) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch(`/api/admin/toko/${tokoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extendHari: durasi }),
      })
      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Gagal extend")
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
    <ModalWrapper
      title="Perpanjang Manual"
      onClose={onClose}
      loading={loading}
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-400">
          Perpanjang masa aktif toko tanpa kode aktivasi. Cocok untuk bonus,
          kompensasi, atau special deal.
        </p>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Durasi (hari) *
          </label>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => setDurasi(p)}
                className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                  durasi === p
                    ? "bg-blue-600 text-white"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {p} hari
              </button>
            ))}
          </div>
          <input
            type="number"
            min="1"
            value={durasi}
            onChange={(e) => setDurasi(parseInt(e.target.value) || 0)}
            className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500"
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
            disabled={loading || durasi <= 0}
            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
          >
            {loading ? "Memproses..." : `Perpanjang ${durasi} hari`}
          </button>
        </div>
      </div>
    </ModalWrapper>
  )
}

// ============================================
// Modal Reset PIN
// ============================================

function ModalResetPin({
  tokoId,
  onClose,
  onSuccess,
}: {
  tokoId: string
  onClose: () => void
  onSuccess: () => void
}) {
  const [pin, setPin] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = async () => {
    if (pin.length !== 6) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch(`/api/admin/toko/${tokoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetPinOwner: pin }),
      })
      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Gagal reset PIN")
        setLoading(false)
        return
      }

      setSuccess(true)
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2000)
    } catch {
      setError("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  if (success) {
    return (
      <ModalWrapper title="PIN Berhasil Direset" onClose={onClose}>
        <div className="text-center py-4">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
          <p className="text-white font-medium mb-1">PIN owner sudah diganti</p>
          <p className="text-sm text-slate-400">
            PIN baru: <span className="font-mono font-bold text-white">{pin}</span>
          </p>
          <p className="text-11 text-slate-500 mt-3">
            Jangan lupa kirim PIN baru ke owner
          </p>
        </div>
      </ModalWrapper>
    )
  }

  return (
    <ModalWrapper title="Reset PIN Owner" onClose={onClose} loading={loading}>
      <div className="space-y-4">
        <div className="p-3 bg-amber-900/30 border border-amber-800 rounded-lg">
          <p className="text-xs text-amber-300">
            ⚠️ Owner tidak bisa login dengan PIN lama setelah direset. Pastikan
            kirim PIN baru ke owner via WhatsApp.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2 text-center">
            PIN Baru (6 digit)
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={pin}
            onChange={(e) =>
              setPin(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
            }
            className="w-full h-16 rounded-xl bg-slate-900 border-2 border-slate-700 text-center text-3xl font-bold text-white font-mono tracking-[0.5em] focus:outline-none focus:border-blue-500"
            placeholder="000000"
            autoFocus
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
            disabled={loading || pin.length !== 6}
            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium transition-colors"
          >
            {loading ? "Mereset..." : "Reset PIN"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  )
}

// ============================================
// Modal Confirm (Toggle Aktif / Delete)
// ============================================

function ModalConfirm({
  title,
  message,
  confirmText,
  danger = false,
  onClose,
  onConfirm,
}: {
  title: string
  message: string
  confirmText: string
  danger?: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
}) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    await onConfirm()
    setLoading(false)
  }

  return (
    <ModalWrapper title={title} onClose={onClose} loading={loading}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              danger ? "bg-red-900/30" : "bg-amber-900/30"
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 ${danger ? "text-red-400" : "text-amber-400"}`}
            />
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{message}</p>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 py-2.5 rounded-lg text-white text-sm font-medium transition-colors ${
              danger
                ? "bg-red-600 hover:bg-red-500"
                : "bg-amber-600 hover:bg-amber-500"
            }`}
          >
            {loading ? "Memproses..." : confirmText}
          </button>
        </div>
      </div>
    </ModalWrapper>
  )
}

// ============================================
// Modal Wrapper
// ============================================

function ModalWrapper({
  title,
  onClose,
  loading = false,
  children,
}: {
  title: string
  onClose: () => void
  loading?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-700 sticky top-0 bg-slate-800">
          <h3 className="font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-700 disabled:opacity-50"
          >
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function ModalInput({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  disabled?: boolean
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 px-4 text-white text-sm focus:outline-none focus:border-blue-500 disabled:opacity-50"
        disabled={disabled}
      />
    </div>
  )
}