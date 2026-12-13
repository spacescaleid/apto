"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input, Button, showToast } from "@/components/ui"

export function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    namaToko: "",
    namaOwner: "",
    telepon: "",
    pin: "",
    konfirmasiPin: "",
    alamat: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Record<string, string> = {}
    if (!form.namaToko.trim()) newErrors.namaToko = "Nama toko harus diisi"
    if (!form.namaOwner.trim()) newErrors.namaOwner = "Nama pemilik harus diisi"
    if (form.telepon.length < 10) newErrors.telepon = "Nomor minimal 10 digit"
    if (form.pin.length !== 6) newErrors.pin = "PIN harus 6 digit"
    if (form.pin !== form.konfirmasiPin)
      newErrors.konfirmasiPin = "PIN konfirmasi tidak cocok"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaToko: form.namaToko,
          namaOwner: form.namaOwner,
          telepon: form.telepon,
          pin: form.pin,
          alamat: form.alamat || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrors({ telepon: data.error || "Gagal mendaftar" })
        setLoading(false)
        return
      }

      showToast.success("Berhasil daftar! Silakan login")
      router.push("/login")
    } catch {
      showToast.error("Gagal terhubung ke server")
      setLoading(false)
    }
  }

  const handleChangeForm = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <Input
        label="Nama Toko *"
        value={form.namaToko}
        onChange={(e) => handleChangeForm("namaToko", e.target.value)}
        placeholder="Contoh: Warung Bu Sari"
        error={errors.namaToko}
        disabled={loading}
        autoFocus
      />

      <Input
        label="Nama Pemilik *"
        value={form.namaOwner}
        onChange={(e) => handleChangeForm("namaOwner", e.target.value)}
        placeholder="Nama lengkap Anda"
        error={errors.namaOwner}
        disabled={loading}
      />

      <Input
        label="Nomor Telepon *"
        type="tel"
        inputMode="numeric"
        value={form.telepon}
        onChange={(e) =>
          handleChangeForm("telepon", e.target.value.replace(/[^\d]/g, ""))
        }
        placeholder="081234567890"
        error={errors.telepon}
        helperText="Dipakai untuk identitas akun dan kontak"
        disabled={loading}
      />

      <Input
        label="Alamat Toko"
        value={form.alamat}
        onChange={(e) => handleChangeForm("alamat", e.target.value)}
        placeholder="Opsional"
        disabled={loading}
      />

      <div className="pt-2 border-t border-pos-gray-100">
        <Input
          label="PIN Login (6 digit) *"
          type="text"
          inputMode="numeric"
          value={form.pin}
          onChange={(e) =>
            handleChangeForm("pin", e.target.value.replace(/[^\d]/g, "").slice(0, 6))
          }
          placeholder="Contoh: 123456"
          error={errors.pin}
          helperText="Untuk login. Ingat baik-baik!"
          disabled={loading}
        />
      </div>

      <Input
        label="Konfirmasi PIN *"
        type="text"
        inputMode="numeric"
        value={form.konfirmasiPin}
        onChange={(e) =>
          handleChangeForm(
            "konfirmasiPin",
            e.target.value.replace(/[^\d]/g, "").slice(0, 6)
          )
        }
        placeholder="Ulangi PIN"
        error={errors.konfirmasiPin}
        disabled={loading}
      />

      <div className="pt-2">
        <Button type="submit" loading={loading} fullWidth size="lg">
          Selesaikan Pendaftaran
        </Button>

        <p className="text-11 text-pos-gray-500 text-center mt-3">
          Setelah daftar, kamu dapat trial gratis 30 hari.
          <br />
          Tanpa kartu kredit, tanpa biaya tersembunyi.
        </p>
      </div>
    </form>
  )
}
