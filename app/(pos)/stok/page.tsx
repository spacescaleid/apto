import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { StokView } from "@/components/stok/StokView"

export default async function StokPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  return <StokView role={session.role} />
}