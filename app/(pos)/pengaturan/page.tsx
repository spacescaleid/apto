import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PengaturanView } from "@/components/pengaturan/PengaturanView"

export default async function PengaturanPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  if (session.role !== "OWNER") {
    redirect("/kasir")
  }

  return <PengaturanView currentUserId={session.userId} />
}