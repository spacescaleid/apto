"use client"

import {
  applyHutangOverlay,
  applyKategoriOverlay,
  applyPelangganOverlay,
  applyProdukOverlay,
  applyTokoOverlay,
  applyUserOverlay,
  applyWaOverlay,
  mergeLaporan,
  transaksiDemoBaru,
} from "./apply"
import { mutateOverlay, readOverlay, resetSandbox } from "./store"
import type { DemoKategori, DemoPelanggan, DemoProduk, DemoUser } from "./types"

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

function idBaru(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`
}

function pecahUrl(input: RequestInfo | URL): { path: string; query: URLSearchParams } {
  const raw =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url
  const url = new URL(raw, window.location.origin)
  return { path: url.pathname, query: url.searchParams }
}

async function bacaJson<T>(init?: RequestInit): Promise<T> {
  if (!init?.body) return {} as T
  if (typeof init.body === "string") return JSON.parse(init.body) as T
  return {} as T
}

// Tentukan handler berdasarkan path + method. Mengembalikan null bila request
// tidak ditangani di sandbox (lanjut ke jaringan).
export async function handleDemoRequest(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  asli: typeof fetch
): Promise<Response | null> {
  const method = (init?.method ?? "GET").toUpperCase()
  const { path, query } = pecahUrl(input)

  if (!path.startsWith("/api/")) return null

  // Logout: teruskan ke server supaya cookie sesi dicabut, lalu bersihkan
  // lapisan sandbox agar sesi demo berikutnya mulai dari data bersih.
  if (path === "/api/auth/logout" && method === "POST") {
    const res = await asli(input, init)
    resetSandbox()
    // Jaring pengaman: server menghapus cookie, tapi pastikan juga di klien.
    document.cookie = "apto-demo=; Path=/; Max-Age=0"
    return res
  }

  // ==== GET (tulis ulang respons dengan overlay) ====
  if (method === "GET") {
    const overlay = readOverlay()

    if (path === "/api/produk") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        produk: applyProdukOverlay(base.produk as DemoProduk[], overlay),
      })
    }

    if (path === "/api/kategori") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        kategori: applyKategoriOverlay(
          base.kategori as DemoKategori[],
          overlay
        ),
      })
    }

    if (path === "/api/pelanggan") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        pelanggan: applyPelangganOverlay(
          base.pelanggan as DemoPelanggan[],
          overlay
        ),
      })
    }

    if (path.startsWith("/api/pelanggan/")) {
      const base = await (await asli(input, init)).json()
      if (!base?.pelanggan) return json(base)

      const p = base.pelanggan
      const overlayPelanggan = applyPelangganOverlay(
        [p as DemoPelanggan],
        overlay
      )[0]

      const hutang = applyHutangOverlay(p.hutang ?? [], overlay)
      const totalHutang = hutang
        .filter((h: { status: string }) => h.status === "BELUM_LUNAS")
        .reduce((s: number, h: { sisa: number }) => s + h.sisa, 0)

      return json({
        pelanggan: {
          ...p,
          ...overlayPelanggan,
          hutang,
          totalHutang,
        },
      })
    }

    if (path === "/api/toko") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        toko: base.toko ? applyTokoOverlay(base.toko, overlay) : base.toko,
      })
    }

    if (path === "/api/user") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        users: applyUserOverlay(base.users as DemoUser[], overlay),
      })
    }

    if (path === "/api/wa/settings") {
      const base = await (await asli(input, init)).json()
      return json({
        ...base,
        settings: base.settings
          ? applyWaOverlay(base.settings, overlay)
          : base.settings,
      })
    }

    if (path === "/api/laporan") {
      const base = await (await asli(input, init)).json()
      const produkBase = await (await asli("/api/produk", undefined)).json()

      const produkKategori: Record<string, string | null> = {}
      for (const p of applyProdukOverlay(
        (produkBase.produk ?? []) as DemoProduk[],
        overlay
      )) {
        produkKategori[p.id] = p.kategori?.nama ?? null
      }

      return json(mergeLaporan(base, overlay, produkKategori))
    }

    return null
  }

  // ==== WRITE (tidak pernah menyentuh jaringan) ====

  if (path === "/api/produk" && method === "POST") {
    const data = await bacaJson<Record<string, unknown>>(init)
    const id = idBaru("demo-produk")

    mutateOverlay((o) => {
      o.produk.created.push({
        id,
        nama: String(data.nama ?? ""),
        harga: Number(data.harga ?? 0),
        hargaModal: (data.hargaModal as number | null) ?? null,
        stok: Number(data.stok ?? 0),
        stokMinimal: Number(data.stokMinimal ?? 5),
        barcode: (data.barcode as string | null) ?? null,
        satuan: String(data.satuan ?? "pcs"),
        aktif: true,
        kategoriId: (data.kategoriId as string | null) ?? null,
        kategori: null,
      })
      return o
    })

    return json({ success: true, produk: { id, ...data } })
  }

  if (path.startsWith("/api/produk/") && method === "PUT") {
    const id = path.split("/")[3]
    const data = await bacaJson<Record<string, unknown>>(init)

    mutateOverlay((o) => {
      o.produk.updated[id] = {
        ...(o.produk.updated[id] ?? {}),
        ...(data as Partial<DemoProduk>),
      }
      return o
    })

    return json({ success: true, produk: { id, ...data } })
  }

  if (path.startsWith("/api/produk/") && method === "DELETE") {
    const id = path.split("/")[3]

    mutateOverlay((o) => {
      // Soft delete, sama seperti route asli (aktif = false)
      o.produk.updated[id] = { ...(o.produk.updated[id] ?? {}), aktif: false }
      return o
    })

    return json({ success: true })
  }

  if (path === "/api/stok" && method === "POST") {
    const data = await bacaJson<{ produkId: string; jumlah: number }>(init)

    mutateOverlay((o) => {
      o.stokDelta[data.produkId] =
        (o.stokDelta[data.produkId] ?? 0) + Number(data.jumlah ?? 0)
      return o
    })

    // Nilai stok baru akan benar begitu GET /api/produk berikutnya dihitung;
    // untuk respons ini cukup kembalikan angka delta agar UI tidak error.
    return json({ success: true, stokBaru: null })
  }

  if (path === "/api/kategori" && method === "POST") {
    const data = await bacaJson<{ nama: string; urutan?: number }>(init)
    const id = idBaru("demo-kategori")

    mutateOverlay((o) => {
      const urutan =
        data.urutan ??
        Math.max(0, ...o.kategori.created.map((k) => k.urutan)) + 1
      o.kategori.created.push({ id, nama: String(data.nama ?? "").trim(), urutan })
      return o
    })

    return json({ success: true, kategori: { id, nama: data.nama, urutan: data.urutan ?? 1 } })
  }

  if (path.startsWith("/api/kategori/") && method === "PUT") {
    const id = path.split("/")[3]
    const data = await bacaJson<Record<string, unknown>>(init)

    mutateOverlay((o) => {
      const created = o.kategori.created.find((k) => k.id === id)
      if (created) {
        Object.assign(created, data)
      } else {
        o.kategori.updated[id] = { ...(o.kategori.updated[id] ?? {}), ...data }
      }
      return o
    })

    return json({ success: true, kategori: { id, ...data } })
  }

  if (path.startsWith("/api/kategori/") && method === "DELETE") {
    const id = path.split("/")[3]

    mutateOverlay((o) => {
      const idx = o.kategori.created.findIndex((k) => k.id === id)
      if (idx >= 0) o.kategori.created.splice(idx, 1)
      else o.kategori.deleted.push(id)
      return o
    })

    return json({ success: true })
  }

  if (path === "/api/pelanggan" && method === "POST") {
    const data = await bacaJson<{ nama: string; telepon?: string }>(init)
    const id = idBaru("demo-pelanggan")

    mutateOverlay((o) => {
      o.pelanggan.created.push({
        id,
        nama: String(data.nama ?? "").trim(),
        telepon: data.telepon?.trim() || null,
        createdAt: new Date().toISOString(),
      })
      return o
    })

    return json({
      success: true,
      pelanggan: { id, nama: data.nama, telepon: data.telepon ?? null },
    })
  }

  if (path === "/api/toko" && method === "PUT") {
    const data = await bacaJson<Record<string, unknown>>(init)

    mutateOverlay((o) => {
      o.toko = { ...(o.toko ?? {}), ...data }
      return o
    })

    return json({ success: true, toko: data })
  }

  if (path === "/api/user" && method === "POST") {
    const data = await bacaJson<{
      nama: string
      role: "OWNER" | "KASIR"
    }>(init)
    const id = idBaru("demo-user")

    mutateOverlay((o) => {
      o.users.created.push({
        id,
        nama: String(data.nama ?? "").trim(),
        role: data.role ?? "KASIR",
        aktif: true,
        createdAt: new Date().toISOString(),
      })
      return o
    })

    return json({
      success: true,
      user: { id, nama: data.nama, role: data.role, aktif: true },
    })
  }

  if (path.startsWith("/api/user/") && method === "PUT") {
    const id = path.split("/")[3]
    const data = await bacaJson<Record<string, unknown>>(init)
    // PIN tidak pernah disimpan ke localStorage.
    const { pin: _pin, ...aman } = data

    mutateOverlay((o) => {
      const created = o.users.created.find((u) => u.id === id)
      if (created) {
        Object.assign(created, aman)
      } else {
        o.users.updated[id] = { ...(o.users.updated[id] ?? {}), ...aman }
      }
      return o
    })

    return json({ success: true, user: { id, ...aman } })
  }

  if (path === "/api/wa/settings" && method === "PUT") {
    const data = await bacaJson<Record<string, unknown>>(init)

    mutateOverlay((o) => {
      o.wa = { ...(o.wa ?? {}), ...data }
      return o
    })

    return json({ success: true, settings: data })
  }

  if (path === "/api/transaksi" && method === "POST") {
    const data = await bacaJson<Parameters<typeof transaksiDemoBaru>[0]>(init)
    const trx = transaksiDemoBaru(data, readOverlay())

    mutateOverlay((o) => {
      o.transaksi.push(trx)
      // Stok berkurang sebagai delta, jadi tidak perlu nilai awal dari server.
      for (const item of trx.items) {
        o.stokDelta[item.produkId] =
          (o.stokDelta[item.produkId] ?? 0) - item.jumlah
      }
      return o
    })

    return json({
      success: true,
      transaksi: {
        id: trx.id,
        nomorStruk: trx.nomorStruk,
        total: trx.total,
        kembalian: trx.kembalian,
        sebagaiHutang: trx.status === "HUTANG",
      },
    })
  }

  if (path.startsWith("/api/hutang/") && path.endsWith("/bayar")) {
    const id = path.split("/")[3]
    const data = await bacaJson<{ jumlah: number }>(init)

    mutateOverlay((o) => {
      o.bayarHutang[id] = (o.bayarHutang[id] ?? 0) + Number(data.jumlah ?? 0)
      return o
    })

    return json({ success: true, lunas: false })
  }

  // Endpoint dengan efek samping nyata: pembayaran menulis file ke server dan
  // mengirim WhatsApp, lisensi mengubah tanggal jatuh tempo, wa/* mengirim
  // pesan sungguhan. Di sandbox semuanya dijawab sukses tanpa efek.
  if (
    path === "/api/pembayaran" ||
    path === "/api/license/activate" ||
    path.startsWith("/api/wa/")
  ) {
    return json({ success: true })
  }

  return null
}
