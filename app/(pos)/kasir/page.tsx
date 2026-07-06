import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { KasirView } from "@/components/kasir/KasirView"

export const dynamic = "force-dynamic"

export default async function KasirPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const [produk, kategori] = await Promise.all([
    db.produk.findMany({
      where: { tokoId: session.tokoId, aktif: true },
      include: { kategori: true },
      orderBy: { nama: "asc" },
    }),
    db.kategori.findMany({
      where: { tokoId: session.tokoId },
      orderBy: { urutan: "asc" },
    }),
  ])

  return (
    <KasirView
      produk={produk.map((p) => ({
        id: p.id,
        nama: p.nama,
        harga: p.harga,
        hargaModal: p.hargaModal,
        stok: p.stok,
        stokMinimal: p.stokMinimal,
        satuan: p.satuan,
        kategori: p.kategori?.nama || null,
        barcode: p.barcode,
      }))}
      kategori={kategori.map((k) => ({
        id: k.id,
        nama: k.nama,
      }))}
    />
  )
}
