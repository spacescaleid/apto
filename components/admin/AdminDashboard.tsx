"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  LogOut,
  Store,
  Copy,
  Check,
  RefreshCw,
  Search,
  X,
  Filter,
  AlertCircle,
  ChevronDown,
  Users,
  Bell,
  CreditCard,
  Wallet,
} from "lucide-react"

interface Toko {
  id: string
  nama: string
  telepon: string | null
  alamat: string | null
  tipeAkses: string
  statusAktif: boolean
  tanggalDaftar: string
  jatuhTempo: string
  sisaHari: number
  jumlahUser: number
  jumlahTransaksi: number
}

interface Props {
  adminNama: string
}

type StatusFilter = "SEMUA" | "TRIAL" | "AKTIF" | "EXPIRED" | "URGENT"
type SortBy = "TERBARU" | "TERLAMA" | "SISA_HARI_ASC" | "SISA_HARI_DESC"

export function AdminDashboard({ adminNama }: Props) {
  const router = useRouter()
  const [tokos, setTokos] = useState<Toko[]>([])
  const [loading, setLoading] = useState(true)
  const [pendingPembayaran, setPendingPembayaran] = useState(0)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [generatedKode, setGeneratedKode] = useState<{
    tokoId: string
    kode: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("SEMUA")
  const [sortBy, setSortBy] = useState<SortBy>("TERBARU")

  const fetchTokos = useCallback(async () => {
    setLoading(true)
    try {
      const [tokosRes, pendingRes] = await Promise.all([
        fetch("/api/admin/toko"),
        fetch("/api/admin/pembayaran?status=PENDING_REVIEW"),
      ])

      if (tokosRes.ok) {
        const data = await tokosRes.json()
        setTokos(data.tokos)
      }

      if (pendingRes.ok) {
        const data = await pendingRes.json()
        setPendingPembayaran(data.pembayaran.length)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTokos()
  }, [fetchTokos])

  const stats = useMemo(() => {
    return {
      total: tokos.length,
      trial: tokos.filter((t) => t.tipeAkses === "TRIAL" && t.sisaHari >= 0)
        .length,
      aktif: tokos.filter((t) => t.tipeAkses === "AKTIF" && t.sisaHari >= 0)
        .length,
      expired: tokos.filter((t) => t.sisaHari < 0).length,
      urgent: tokos.filter((t) => t.sisaHari >= 0 && t.sisaHari <= 5).length,
    }
  }, [tokos])

  const filteredTokos = useMemo(() => {
    let result = tokos

    if (search.trim()) {
      const q = search.toLowerCase().trim()
      result = result.filter(
        (t) =>
          t.nama.toLowerCase().includes(q) ||
          t.telepon?.toLowerCase().includes(q) ||
          t.alamat?.toLowerCase().includes(q)
      )
    }

    switch (statusFilter) {
      case "TRIAL":
        result = result.filter(
          (t) => t.tipeAkses === "TRIAL" && t.sisaHari >= 0
        )
        break
      case "AKTIF":
        result = result.filter(
          (t) => t.tipeAkses === "AKTIF" && t.sisaHari >= 0
        )
        break
      case "EXPIRED":
        result = result.filter((t) => t.sisaHari < 0)
        break
      case "URGENT":
        result = result.filter((t) => t.sisaHari >= 0 && t.sisaHari <= 5)
        break
    }

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "TERBARU":
          return (
            new Date(b.tanggalDaftar).getTime() -
            new Date(a.tanggalDaftar).getTime()
          )
        case "TERLAMA":
          return (
            new Date(a.tanggalDaftar).getTime() -
            new Date(b.tanggalDaftar).getTime()
          )
        case "SISA_HARI_ASC":
          return a.sisaHari - b.sisaHari
        case "SISA_HARI_DESC":
          return b.sisaHari - a.sisaHari
      }
    })

    return result
  }, [tokos, search, statusFilter, sortBy])

  const handleGenerate = async (tokoId: string) => {
    setGeneratingId(tokoId)
    try {
      const res = await fetch("/api/admin/generate-kode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokoId, durasi: 30 }),
      })

      const data = await res.json()

      if (res.ok) {
        setGeneratedKode({ tokoId, kode: data.kode })
        setCopied(false)
      } else {
        alert(data.error || "Gagal generate")
      }
    } catch {
      alert("Gagal terhubung")
    } finally {
      setGeneratingId(null)
    }
  }

  const handleCopy = (kode: string) => {
    navigator.clipboard.writeText(kode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    router.push("/admin/login")
    router.refresh()
  }

  const handleReset = () => {
    setSearch("")
    setStatusFilter("SEMUA")
    setSortBy("TERBARU")
  }

  const formatTanggal = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

  const hasActiveFilter =
    search.trim() !== "" || statusFilter !== "SEMUA" || sortBy !== "TERBARU"

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Store className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">Apto Admin</h1>
              <p className="text-xs text-slate-400">Halo, {adminNama}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link
              href="/admin/pembayaran"
              className="relative p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Verifikasi Pembayaran"
            >
              <CreditCard className="w-4 h-4" />
              {pendingPembayaran > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-11 font-bold flex items-center justify-center">
                  {pendingPembayaran}
                </span>
              )}
            </Link>
            <Link
              href="/admin/rekening"
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Kelola Rekening"
            >
              <Wallet className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/reminder"
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Reminder WhatsApp"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/users"
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Kelola Admin"
            >
              <Users className="w-4 h-4" />
            </Link>
            <button
              onClick={fetchTokos}
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Alert Pembayaran Pending */}
        {pendingPembayaran > 0 && (
          <Link
            href="/admin/pembayaran"
            className="block mb-6 bg-amber-900/20 border border-amber-800 rounded-xl p-4 hover:bg-amber-900/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">
                  {pendingPembayaran} pembayaran menunggu verifikasi
                </p>
                <p className="text-xs text-amber-300 mt-0.5">
                  Klik untuk cek dan proses sekarang →
                </p>
              </div>
            </div>
          </Link>
        )}

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <StatCard
            label="Total"
            value={stats.total.toString()}
            active={statusFilter === "SEMUA"}
            onClick={() => setStatusFilter("SEMUA")}
          />
          <StatCard
            label="Trial"
            value={stats.trial.toString()}
            variant="blue"
            active={statusFilter === "TRIAL"}
            onClick={() => setStatusFilter("TRIAL")}
          />
          <StatCard
            label="Berlangganan"
            value={stats.aktif.toString()}
            variant="green"
            active={statusFilter === "AKTIF"}
            onClick={() => setStatusFilter("AKTIF")}
          />
          <StatCard
            label="Urgent (≤5 hari)"
            value={stats.urgent.toString()}
            variant="amber"
            active={statusFilter === "URGENT"}
            onClick={() => setStatusFilter("URGENT")}
          />
          <StatCard
            label="Expired"
            value={stats.expired.toString()}
            variant="red"
            active={statusFilter === "EXPIRED"}
            onClick={() => setStatusFilter("EXPIRED")}
          />
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari nama toko, telepon, atau alamat..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 rounded-lg bg-slate-900 border border-slate-700 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="h-11 w-full md:w-auto min-w-[180px] appearance-none rounded-lg bg-slate-900 border border-slate-700 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="TERBARU">Terbaru daftar</option>
                <option value="TERLAMA">Terlama daftar</option>
                <option value="SISA_HARI_ASC">Sisa hari (paling sedikit)</option>
                <option value="SISA_HARI_DESC">Sisa hari (paling banyak)</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {hasActiveFilter && (
              <button
                onClick={handleReset}
                className="h-11 px-4 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <X className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>

          {hasActiveFilter && (
            <div className="mt-3 pt-3 border-t border-slate-700 flex items-center gap-2 text-xs text-slate-400">
              <Filter className="w-3 h-3" />
              <span>
                Menampilkan{" "}
                <strong className="text-white">{filteredTokos.length}</strong>{" "}
                dari <strong className="text-white">{tokos.length}</strong> toko
              </span>
            </div>
          )}
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <h2 className="font-semibold text-white">
              {statusFilter === "SEMUA" && "Semua Toko"}
              {statusFilter === "TRIAL" && "Toko Trial"}
              {statusFilter === "AKTIF" && "Toko Berlangganan"}
              {statusFilter === "URGENT" && "Toko Urgent (≤5 hari)"}
              {statusFilter === "EXPIRED" && "Toko Expired"}
            </h2>
            <span className="text-xs text-slate-400">
              {filteredTokos.length} toko
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              Memuat data...
            </div>
          ) : filteredTokos.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">
                {tokos.length === 0
                  ? "Belum ada toko terdaftar"
                  : "Tidak ada toko yang cocok dengan filter"}
              </p>
              {hasActiveFilter && (
                <button
                  onClick={handleReset}
                  className="mt-4 text-sm text-blue-400 hover:text-blue-300 underline"
                >
                  Reset filter
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {filteredTokos.map((toko) => (
                <div key={toko.id} className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <Link
                      href={`/admin/toko/${toko.id}`}
                      className="flex-1 min-w-0 hover:opacity-80 transition-opacity"
                    >
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-semibold text-white truncate">
                          {toko.nama}
                        </p>
                        <StatusBadge
                          type={toko.tipeAkses}
                          sisaHari={toko.sisaHari}
                        />
                      </div>

                      <div className="text-xs text-slate-400 space-y-0.5">
                        <p>📱 {toko.telepon || "—"}</p>
                        <p>
                          📅 Sampai: {formatTanggal(toko.jatuhTempo)}
                          {toko.sisaHari >= 0
                            ? ` (${toko.sisaHari} hari lagi)`
                            : ` (lewat ${Math.abs(toko.sisaHari)} hari)`}
                        </p>
                        <p>
                          🛒 {toko.jumlahTransaksi} transaksi ·{" "}
                          {toko.jumlahUser} user
                        </p>
                      </div>
                    </Link>

                    <div className="flex-shrink-0">
                      {generatedKode?.tokoId === toko.id ? (
                        <div className="flex items-center gap-2">
                          <div className="px-4 py-2 bg-blue-600/20 border border-blue-500 rounded-lg">
                            <p className="text-11 text-blue-300">Kode</p>
                            <p className="text-2xl font-bold text-white font-mono tracking-widest">
                              {generatedKode.kode}
                            </p>
                          </div>
                          <button
                            onClick={() => handleCopy(generatedKode.kode)}
                            className="p-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
                          >
                            {copied ? (
                              <Check className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleGenerate(toko.id)}
                          disabled={generatingId === toko.id}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                        >
                          {generatingId === toko.id
                            ? "Generating..."
                            : "Generate Kode"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          <p>
            💡 Klik stat card untuk filter · Klik nama toko untuk detail
          </p>
        </div>
      </main>
    </div>
  )
}

function StatCard({
  label,
  value,
  variant = "neutral",
  active = false,
  onClick,
}: {
  label: string
  value: string
  variant?: "neutral" | "blue" | "green" | "amber" | "red"
  active?: boolean
  onClick?: () => void
}) {
  const variantClasses = {
    neutral: {
      text: "text-white",
      border: active
        ? "border-slate-400"
        : "border-slate-700 hover:border-slate-600",
    },
    blue: {
      text: "text-blue-400",
      border: active
        ? "border-blue-500"
        : "border-slate-700 hover:border-blue-500/50",
    },
    green: {
      text: "text-green-400",
      border: active
        ? "border-green-500"
        : "border-slate-700 hover:border-green-500/50",
    },
    amber: {
      text: "text-amber-400",
      border: active
        ? "border-amber-500"
        : "border-slate-700 hover:border-amber-500/50",
    },
    red: {
      text: "text-red-400",
      border: active
        ? "border-red-500"
        : "border-slate-700 hover:border-red-500/50",
    },
  }

  const cls = variantClasses[variant]

  return (
    <button
      onClick={onClick}
      className={`bg-slate-800 border-2 ${cls.border} rounded-xl p-4 text-left transition-all ${
        active ? "ring-2 ring-blue-500/30" : ""
      }`}
    >
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${cls.text}`}>{value}</p>
    </button>
  )
}

function StatusBadge({ type, sisaHari }: { type: string; sisaHari: number }) {
  if (sisaHari < 0) {
    return (
      <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-red-900/50 text-red-300">
        Expired
      </span>
    )
  }

  if (sisaHari <= 5) {
    return (
      <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-amber-900/50 text-amber-300">
        Urgent {sisaHari}d
      </span>
    )
  }

  if (type === "TRIAL") {
    return (
      <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-blue-900/50 text-blue-300">
        Trial
      </span>
    )
  }

  return (
    <span className="px-2 py-0.5 rounded-full text-11 font-medium bg-green-900/50 text-green-300">
      Aktif
    </span>
  )
}