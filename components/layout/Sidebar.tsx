"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { showToast } from "@/components/ui"
import type { SessionPayload, Role } from "@/types"
import {
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react"

interface MenuItem {
  href: string
  label: string
  icon: typeof ShoppingCart
  roles: Role[]
}

const menuItems: MenuItem[] = [
  { href: "/kasir", label: "Kasir", icon: ShoppingCart, roles: ["OWNER", "KASIR"] },
  { href: "/stok", label: "Stok", icon: Package, roles: ["OWNER", "KASIR"] },
  { href: "/hutang", label: "Hutang", icon: Users, roles: ["OWNER", "KASIR"] },
  { href: "/laporan", label: "Laporan", icon: BarChart3, roles: ["OWNER"] },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ["OWNER"] },
]

interface Props {
  session: SessionPayload
}

export function Sidebar({ session }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  const filtered = menuItems.filter((item) => item.roles.includes(session.role))

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      showToast.success("Berhasil keluar")
      router.push("/login")
      router.refresh()
    } catch {
      showToast.error("Gagal keluar")
    }
  }

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col shrink-0",
        "w-20 lg:w-56 bg-white border-r border-pos-gray-200"
      )}
    >
      <div className="h-nav flex items-center justify-center lg:justify-start lg:px-5 border-b border-pos-gray-200">
        <span className="text-lg font-bold text-pos-primary-800 hidden lg:block">
          Apto
        </span>
        <span className="text-lg font-bold text-pos-primary-800 lg:hidden">
          A
        </span>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2 lg:px-3">
        {filtered.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/")
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 h-touch rounded-lg",
                "transition-colors duration-150 no-select",
                "justify-center lg:justify-start",
                isActive
                  ? "bg-pos-primary-50 text-pos-primary-800 font-medium"
                  : "text-pos-gray-700 hover:bg-pos-gray-100"
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="hidden lg:block text-sm">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-pos-gray-200">
        <div className="hidden lg:block mb-3 px-2">
          <p className="text-sm font-medium text-pos-gray-900 truncate">
            {session.nama}
          </p>
          <p className="text-xs text-pos-gray-500">
            {session.role === "OWNER" ? "Pemilik" : "Kasir"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 px-3 h-touch rounded-lg w-full",
            "text-pos-gray-700 hover:bg-pos-red-50 hover:text-pos-red-600",
            "transition-colors justify-center lg:justify-start"
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="hidden lg:block text-sm">Keluar</span>
        </button>
      </div>
    </aside>
  )
}