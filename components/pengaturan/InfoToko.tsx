"use client"

import { useState, useEffect } from "react"
import { Input, Button, Card } from "@/components/ui"
import { useToko, useUpdateToko } from "@/hooks/usePengaturan"
import { Store } from "lucide-react"

export function InfoToko() {
  const { data, isLoading } = useToko()
  const updateMutation = useUpdateToko()

  const [form, setForm] = useState({
    nama: "",
    alamat: "",
    telepon: "",
  })

  const [edited, setEdited] = useState(false)

  useEffect(() => {
    if (data?.toko) {
      setForm({
        nama: data.toko.nama,
        alamat: data.toko.alamat || "",
        telepon: data.toko.telepon || "",
      })
    }
  }, [data])

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setEdited(true)
  }

  const handleSave = () => {
    if (!form.nama.trim()) return

    updateMutation.mutate(
      {
        nama: form.nama.trim(),
        alamat: form.alamat.trim() || undefined,
        telepon: form.telepon.trim() || undefined,
      },
      {
        onSuccess: () => setEdited(false),
      }
    )
  }

  if (isLoading) {
    return (
      <Card>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-pos-gray-200 rounded w-1/3" />
          <div className="h-10 bg-pos-gray-100 rounded" />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Store className="w-4 h-4 text-pos-primary-800" />
        <h2 className="font-semibold text-sm text-pos-gray-900">
          Informasi Toko
        </h2>
      </div>

      <div className="space-y-3">
        <Input
          label="Nama Toko *"
          value={form.nama}
          onChange={(e) => handleChange("nama", e.target.value)}
          placeholder="Contoh: Warung Bu Sari"
        />

        <Input
          label="Alamat"
          value={form.alamat}
          onChange={(e) => handleChange("alamat", e.target.value)}
          placeholder="Alamat lengkap toko"
        />

        <Input
          label="Nomor Telepon"
          type="tel"
          value={form.telepon}
          onChange={(e) => handleChange("telepon", e.target.value)}
          placeholder="08xx-xxxx-xxxx"
        />

        {edited && (
          <div className="flex gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (data?.toko) {
                  setForm({
                    nama: data.toko.nama,
                    alamat: data.toko.alamat || "",
                    telepon: data.toko.telepon || "",
                  })
                  setEdited(false)
                }
              }}
              disabled={updateMutation.isPending}
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              loading={updateMutation.isPending}
              disabled={!form.nama.trim()}
            >
              Simpan
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}