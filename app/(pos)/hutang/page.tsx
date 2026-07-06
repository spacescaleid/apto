import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { HutangView } from "@/components/hutang/HutangView"

export default async function HutangPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  return <HutangView />
}