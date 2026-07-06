"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Zap,
} from "lucide-react"

interface ReminderLog {
  id: string
  namaToko: string
  jenis: string
  status: string
  targetWA: string
  errorMsg: string | null
  createdAt: string
}

export function ReminderPage() {
  const [logs, setLogs] = useState<ReminderLog[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [lastResult, setLastResult] = useState<{
    remindersSent: number
    remindersFailed: number
    adminDigestSent: boolean
  } | null>(null)

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/reminder-logs")
      if (res.ok) {
        const data = await res.json()
        setLogs(data.logs)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const handleRunReminder = async () => {
    if (
      !confirm(
        "Jalankan reminder sekarang? Ini akan kirim WA ke toko yang memenuhi kriteria (H-7, H-3, H-1, dll)."
      )
    ) {
      return
    }

    setRunning(true)
    setLastResult(null)

    try {
      const res = await fetch("/api/admin/run-reminder", {
        method: "POST",
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || "Gagal menjalankan reminder")
        setRunning(false)
        return
      }

      setLastResult({
        remindersSent: data.remindersSent,
        remindersFailed: data.remindersFailed,
        adminDigestSent: data.adminDigestSent,
      })
      fetchLogs()
    } catch {
      alert("Gagal terhubung ke server")
    } finally {
      setRunning(false)
    }
  }

  const formatDateTime = (d: string) =>
    new Date(d).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })

  const getJenisBadge = (jenis: string) => {
    const colors: Record<string, string> = {
      "H-7": "bg-blue-900/50 text-blue-300",
      "H-3": "bg-amber-900/50 text-amber-300",
      "H-1": "bg-orange-900/50 text-orange-300",
      "H+0": "bg-red-900/50 text-red-300",
      "H+1": "bg-red-900/50 text-red-300",
      "H+3": "bg-red-900/50 text-red-300",
    }
    return colors[jenis] || "bg-slate-700 text-slate-300"
  }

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
          <div>
            <h1 className="font-bold text-white">Reminder WhatsApp</h1>
            <p className="text-xs text-slate-400">
              Notifikasi otomatis untuk klien
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Info Card */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
          <div className="flex items-start gap-3 mb-4">
            <Zap className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-white mb-1">
                Cara Kerja Reminder
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Sistem otomatis mengirim WA ke owner toko berdasarkan sisa hari
                langganan. Setiap jenis reminder cuma dikirim 1x per hari untuk
                mencegah spam.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
            <ReminderRule
              label="H-7"
              desc="7 hari sebelum expired"
              color="blue"
            />
            <ReminderRule
              label="H-3"
              desc="3 hari sebelum expired"
              color="amber"
            />
            <ReminderRule
              label="H-1"
              desc="Besok expired"
              color="orange"
            />
            <ReminderRule
              label="H+0"
              desc="Hari ini expired"
              color="red"
            />
            <ReminderRule
              label="H+1"
              desc="Lewat 1 hari"
              color="red"
            />
            <ReminderRule
              label="H+3"
              desc="Lewat 3 hari (urgent)"
              color="red"
            />
          </div>
        </div>

        {/* Manual Trigger */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-white mb-1">Test Manual</h2>
              <p className="text-xs text-slate-400">
                Jalankan reminder sekarang untuk test. Sistem otomatis skip
                toko yang sudah dapat reminder hari ini.
              </p>
            </div>
            <button
              onClick={handleRunReminder}
              disabled={running}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              {running ? "Mengirim..." : "Jalankan Sekarang"}
            </button>
          </div>

          {lastResult && (
            <div className="mt-4 pt-4 border-t border-slate-700">
              <p className="text-xs text-slate-400 mb-2">Hasil eksekusi terakhir:</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 bg-green-900/20 border border-green-800 rounded-lg">
                  <p className="text-11 text-green-300 mb-0.5">Sukses</p>
                  <p className="text-lg font-bold text-green-400">
                    {lastResult.remindersSent}
                  </p>
                </div>
                <div className="p-3 bg-red-900/20 border border-red-800 rounded-lg">
                  <p className="text-11 text-red-300 mb-0.5">Gagal</p>
                  <p className="text-lg font-bold text-red-400">
                    {lastResult.remindersFailed}
                  </p>
                </div>
                <div className="p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                  <p className="text-11 text-blue-300 mb-0.5">Admin Digest</p>
                  <p className="text-lg font-bold text-blue-400">
                    {lastResult.adminDigestSent ? "✓" : "✗"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cron Info */}
        <div className="bg-amber-900/20 border border-amber-800 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-white text-sm mb-1">
                Setup Cron Job (Production)
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Setelah deploy, setup cron job di{" "}
                <a
                  href="https://cron-job.org"
                  target="_blank"
                  rel="noopener"
                  className="text-blue-400 underline"
                >
                  cron-job.org
                </a>{" "}
                (gratis) untuk jalankan reminder otomatis setiap hari jam 08:00.
              </p>
              <div className="bg-slate-900 rounded p-3 font-mono text-11 text-slate-400 space-y-1">
                <p>
                  <span className="text-slate-500">URL:</span>{" "}
                  https://apto.domainkamu.id/api/cron/reminder
                </p>
                <p>
                  <span className="text-slate-500">Method:</span> GET
                </p>
                <p>
                  <span className="text-slate-500">Header:</span> x-cron-secret:
                  [CRON_SECRET]
                </p>
                <p>
                  <span className="text-slate-500">Schedule:</span> 0 8 * * *
                  (setiap hari jam 08:00)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* History Log */}
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" />
              <h2 className="font-semibold text-white">
                Riwayat Reminder (30 terbaru)
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              Memuat...
            </div>
          ) : logs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              Belum ada reminder yang dikirim
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {logs.map((log) => (
                <div key={log.id} className="p-3">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-sm font-medium text-white truncate">
                      {log.namaToko}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-11 font-medium ${getJenisBadge(log.jenis)}`}
                    >
                      {log.jenis}
                    </span>
                    {log.status === "SUKSES" ? (
                      <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                    )}
                  </div>
                  <div className="text-11 text-slate-500 flex items-center gap-2 flex-wrap">
                    <span>📱 {log.targetWA}</span>
                    <span>·</span>
                    <span>{formatDateTime(log.createdAt)}</span>
                  </div>
                  {log.errorMsg && (
                    <p className="text-11 text-red-400 mt-1">❌ {log.errorMsg}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function ReminderRule({
  label,
  desc,
  color,
}: {
  label: string
  desc: string
  color: "blue" | "amber" | "orange" | "red"
}) {
  const colors = {
    blue: "bg-blue-900/20 border-blue-800 text-blue-300",
    amber: "bg-amber-900/20 border-amber-800 text-amber-300",
    orange: "bg-orange-900/20 border-orange-800 text-orange-300",
    red: "bg-red-900/20 border-red-800 text-red-300",
  }

  return (
    <div className={`p-2 border rounded-lg ${colors[color]}`}>
      <p className="font-bold text-sm">{label}</p>
      <p className="text-11 opacity-80">{desc}</p>
    </div>
  )
}