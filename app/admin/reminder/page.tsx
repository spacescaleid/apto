import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { ReminderPage } from "@/components/admin/ReminderPage"

export default async function AdminReminderPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return <ReminderPage />
}