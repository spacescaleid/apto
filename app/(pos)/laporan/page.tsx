import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { LaporanView } from "@/components/laporan/LaporanView"

export default async function LaporanPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  if (session.role !== "OWNER") {
    redirect("/kasir")
  }

  return <LaporanView />
}