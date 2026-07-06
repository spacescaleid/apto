"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { showToast, Modal } from "@/components/ui"
import type { SessionPayload, Role } from "@/types"
import {
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  Menu as MenuIcon,
  Settings,
  LogOut,
  X,
  User,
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
]

interface Props {
  session: SessionPayload
}

export function BottomNav({ session }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)

  const filtered = menuItems.filter((item) => item.roles.includes(session.role))

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      showToast.success("Berhasil keluar")
      setShowMenu(false)
      router.push("/login")
      router.refresh()
    } catch {
      showToast.error("Gagal keluar")
    }
  }

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-pos-gray-200 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around h-nav">
          {filtered.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/")
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1",
                  "flex-1 h-full transition-colors no-select relative",
                  isActive ? "text-pos-primary-800" : "text-pos-gray-500"
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-11 font-medium">{item.label}</span>
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-pos-primary-800 rounded-full" />
                )}
              </Link>
            )
          })}

          <button
            onClick={() => setShowMenu(true)}
            className="flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors no-select text-pos-gray-500"
          >
            <MenuIcon className="w-5 h-5" />
            <span className="text-11 font-medium">Menu</span>
          </button>
        </div>
      </nav>

      <Modal
        open={showMenu}
        onClose={() => setShowMenu(false)}
        showCloseButton={false}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-pos-gray-900">Menu</h2>
            <button
              onClick={() => setShowMenu(false)}
              className="w-11 h-11 -mr-2 rounded-lg hover:bg-pos-gray-100 flex items-center justify-center text-pos-gray-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="flex items-center gap-3 p-4 bg-pos-gray-50 rounded-xl mb-4">
            <div className="w-12 h-12 rounded-full bg-pos-primary-100 text-pos-primary-800 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-pos-gray-900 truncate">
                {session.nama}
              </p>
              <p className="text-xs text-pos-gray-500">
                {session.role === "OWNER" ? "Pemilik" : "Kasir"}
              </p>
            </div>
          </div>

          {/* Menu Items */}
          <div className="space-y-1 mb-4">
            {session.role === "OWNER" && (
              <Link
                href="/pengaturan"
                onClick={() => setShowMenu(false)}
                className="flex items-center gap-3 px-3 h-touch rounded-lg text-pos-gray-700 hover:bg-pos-gray-100 transition-colors"
              >
                <Settings className="w-5 h-5" />
                <span className="text-sm font-medium">Pengaturan</span>
              </Link>
            )}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 h-touch rounded-lg w-full text-pos-red-600 hover:bg-pos-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Keluar</span>
          </button>
        </div>
      </Modal>
    </>
  )
}