import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/Sidebar"
import { BottomNav } from "@/components/layout/BottomNav"
import { DemoBadge } from "@/components/demo/DemoBadge"
import { checkTokoAccess } from "@/lib/lock/lockLogic"

export default async function PosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  // License guard pindah dari proxy ke sini: lebih dekat ke halaman yang
  // dilindungi, tidak membebani setiap request aset, dan tetap server-side.
  if (session.tokoId) {
    const access = await checkTokoAccess(session.tokoId)
    if (!access.allowed) redirect("/expired")
  }

  return (
    <div className="flex h-screen overflow-hidden bg-pos-gray-50">
      <Sidebar session={session} />
      <main className="flex-1 flex flex-col overflow-hidden pb-nav md:pb-0">
        <DemoBadge />
        <div className="flex-1 overflow-hidden">{children}</div>
      </main>
      <BottomNav session={session} />
    </div>
  )
}
