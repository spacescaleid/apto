import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { KasirView } from "@/components/kasir/KasirView"

export const dynamic = "force-dynamic"

// Produk dan kategori dibaca lewat /api/produk dan /api/kategori di klien
// (lihat KasirView). Ini membuat satu jalur data untuk semua halaman, sehingga
// lapisan sandbox demo otomatis berlaku tanpa pengecualian.
export default async function KasirPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  return <KasirView />
}
