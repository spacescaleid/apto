import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { KelolaAdmin } from "@/components/admin/KelolaAdmin"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function AdminUsersPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/admin"
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-bold text-white">Kelola Admin</h1>
            <p className="text-xs text-slate-400">
              Atur user yang bisa akses admin panel
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <KelolaAdmin currentAdminId={session.adminId} />

        <div className="mt-6 p-4 bg-slate-800 rounded-xl border border-slate-700">
          <p className="text-xs text-slate-400">
            💡 <strong className="text-white">Tips keamanan:</strong> Setiap admin bisa
            generate kode aktivasi & kelola toko. Berikan akses hanya ke orang yang
            kamu percaya.
          </p>
        </div>
      </main>
    </div>
  )
}