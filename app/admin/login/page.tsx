import { AdminLoginForm } from "@/components/admin/AdminLoginForm"
import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"

export default async function AdminLoginPage() {
  const admin = await getAdminSession()
  if (admin) redirect("/admin")

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Apto Admin
          </h1>
          <p className="text-sm text-slate-400">
            Panel operator untuk kelola toko klien
          </p>
        </div>

        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
          <AdminLoginForm />
        </div>
      </div>
    </div>
  )
}