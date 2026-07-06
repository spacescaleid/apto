import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/Sidebar"
import { BottomNav } from "@/components/layout/BottomNav"

export default async function PosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  return (
    <div className="flex h-screen overflow-hidden bg-pos-gray-50">
      <Sidebar session={session} />
      <main className="flex-1 overflow-hidden pb-nav md:pb-0">
        {children}
      </main>
      <BottomNav session={session} />
    </div>
  )
}
