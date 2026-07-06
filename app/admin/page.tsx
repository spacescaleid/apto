import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { AdminDashboard } from "@/components/admin/AdminDashboard"

export default async function AdminPage() {
  const admin = await getAdminSession()
  if (!admin) redirect("/admin/login")

  return <AdminDashboard adminNama={admin.nama} />
}