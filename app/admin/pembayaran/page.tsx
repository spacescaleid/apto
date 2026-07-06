import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { PembayaranPanel } from "@/components/admin/PembayaranPanel"

export default async function AdminPembayaranPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return <PembayaranPanel />
}