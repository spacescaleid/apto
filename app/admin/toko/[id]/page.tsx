import { getAdminSession } from "@/lib/adminAuth"
import { redirect } from "next/navigation"
import { TokoDetail } from "@/components/admin/TokoDetail"

export default async function TokoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  const { id } = await params

  return <TokoDetail tokoId={id} />
}