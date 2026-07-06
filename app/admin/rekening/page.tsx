import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { RekeningPanel } from "@/components/admin/RekeningPanel"

export default async function AdminRekeningPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return <RekeningPanel />
}