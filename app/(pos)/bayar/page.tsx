import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { BayarLanggananView } from "@/components/pengaturan/BayarLanggananView"

export default async function BayarPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  if (session.role !== "OWNER") {
    redirect("/kasir")
  }

  return <BayarLanggananView />
}