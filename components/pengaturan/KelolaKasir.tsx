"use client"

import { useState } from "react"
import { useUsers } from "@/hooks/usePengaturan"
import { formatRelatif } from "@/lib/utils"
import { Card, Button, Badge, Skeleton } from "@/components/ui"
import { UserPlus, Users, Pencil } from "lucide-react"
import { ModalTambahKasir } from "./ModalTambahKasir"
import { ModalEditKasir } from "./ModalEditKasir"
import type { UserInfo } from "@/hooks/usePengaturan"

interface Props {
  currentUserId: string
}

export function KelolaKasir({ currentUserId }: Props) {
  const { data, isLoading } = useUsers()
  const [showTambah, setShowTambah] = useState(false)
  const [editUser, setEditUser] = useState<UserInfo | null>(null)

  return (
    <>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-pos-primary-800" />
            <h2 className="font-semibold text-sm text-pos-gray-900">
              Kasir & Pengguna
            </h2>
          </div>

          <Button size="sm" onClick={() => setShowTambah(true)}>
            <UserPlus className="w-4 h-4" />
            Tambah
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-pos-gray-100 -mx-4">
            {data?.users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm text-pos-gray-900 truncate">
                      {u.nama}
                    </p>
                    {u.id === currentUserId && (
                      <Badge variant="info">Anda</Badge>
                    )}
                    {!u.aktif && <Badge variant="locked">Nonaktif</Badge>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-pos-gray-500 mt-0.5">
                    <span>
                      {u.role === "OWNER" ? "Pemilik" : "Kasir"}
                    </span>
                    <span>·</span>
                    <span>Ditambahkan {formatRelatif(u.createdAt)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setEditUser(u)}
                  className="w-10 h-10 rounded-lg text-pos-gray-500 hover:bg-pos-primary-50 hover:text-pos-primary-800 flex items-center justify-center transition-colors"
                  aria-label="Edit user"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ModalTambahKasir
        open={showTambah}
        onClose={() => setShowTambah(false)}
      />

      <ModalEditKasir
        open={!!editUser}
        onClose={() => setEditUser(null)}
        user={editUser}
        isCurrentUser={editUser?.id === currentUserId}
      />
    </>
  )
}