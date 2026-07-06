"use client"

import { useState, useEffect } from "react"
import { Input, Button } from "@/components/ui"
import { useKategori } from "@/hooks/useProduk"
import type { Produk } from "@/types"

interface Props {
  initialData?: Produk
  onSubmit: (data: {
    nama: string
    harga: number
    hargaModal: number | null
    stok: number
    stokMinimal: number
    barcode: string | null
    satuan: string
    kategoriId: string | null
  }) => void
  onCancel: () => void
  loading?: boolean
  submitLabel?: string
}

export function FormProduk({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
  submitLabel = "Simpan",
}: Props) {
  const { data: kategoriData } = useKategori()
  const kategori = kategoriData?.kategori || []

  const [form, setForm] = useState({
    nama: initialData?.nama || "",
    harga: initialData?.harga?.toString() || "",
    hargaModal: initialData?.hargaModal?.toString() || "",
    stok: initialData?.stok?.toString() || "0",
    stokMinimal: initialData?.stokMinimal?.toString() || "5",
    barcode: initialData?.barcode || "",
    satuan: initialData?.satuan || "pcs",
    kategoriId: initialData?.kategoriId || "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {}

    if (!form.nama.trim()) newErrors.nama = "Nama produk harus diisi"
    if (!form.harga || parseInt(form.harga) <= 0)
      newErrors.harga = "Harga harus lebih dari 0"
    if (!form.satuan.trim()) newErrors.satuan = "Satuan harus diisi"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit({
      nama: form.nama.trim(),
      harga: parseInt(form.harga),
      hargaModal: form.hargaModal ? parseInt(form.hargaModal) : null,
      stok: parseInt(form.stok) || 0,
      stokMinimal: parseInt(form.stokMinimal) || 5,
      barcode: form.barcode.trim() || null,
      satuan: form.satuan.trim(),
      kategoriId: form.kategoriId || null,
    })
  }

  return (
    <div className="p-5 space-y-4">
      <Input
        label="Nama Produk *"
        value={form.nama}
        onChange={(e) => handleChange("nama", e.target.value)}
        placeholder="Contoh: Indomie Goreng"
        error={errors.nama}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Harga Jual *"
          type="number"
          inputMode="numeric"
          value={form.harga}
          onChange={(e) => handleChange("harga", e.target.value)}
          placeholder="0"
          error={errors.harga}
        />

        <Input
          label="Harga Modal"
          type="number"
          inputMode="numeric"
          value={form.hargaModal}
          onChange={(e) => handleChange("hargaModal", e.target.value)}
          placeholder="Opsional"
          helperText="Untuk hitung profit"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Stok Saat Ini"
          type="number"
          inputMode="numeric"
          value={form.stok}
          onChange={(e) => handleChange("stok", e.target.value)}
          placeholder="0"
        />

        <Input
          label="Stok Minimal"
          type="number"
          inputMode="numeric"
          value={form.stokMinimal}
          onChange={(e) => handleChange("stokMinimal", e.target.value)}
          placeholder="5"
          helperText="Alert jika di bawah ini"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-pos-gray-700 mb-1.5">
          Kategori
        </label>
        <select
          value={form.kategoriId}
          onChange={(e) => handleChange("kategoriId", e.target.value)}
          className="w-full h-touch rounded-xl border border-pos-gray-300 bg-white px-4 text-sm focus:outline-none focus:border-pos-primary-800 focus:ring-4 focus:ring-pos-primary-100"
        >
          <option value="">-- Pilih Kategori --</option>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nama}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Satuan *"
          value={form.satuan}
          onChange={(e) => handleChange("satuan", e.target.value)}
          placeholder="pcs, kg, bungkus"
          error={errors.satuan}
        />

        <Input
          label="Barcode"
          value={form.barcode}
          onChange={(e) => handleChange("barcode", e.target.value)}
          placeholder="Opsional"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
          fullWidth
        >
          Batal
        </Button>
        <Button onClick={handleSubmit} loading={loading} fullWidth>
          {submitLabel}
        </Button>
      </div>
    </div>
  )
}