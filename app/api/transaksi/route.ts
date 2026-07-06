import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { generateNomorStruk } from "@/lib/utils"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { templateAlertStok } from "@/lib/wa/templates"
import { z } from "zod"

const transaksiSchema = z.object({
  items: z
    .array(
      z.object({
        produkId: z.string(),
        namaProduk: z.string(),
        hargaSatuan: z.number().int().positive(),
        hargaModal: z.number().int().nullable(),
        jumlah: z.number().int().positive(),
        subtotal: z.number().int().positive(),
      })
    )
    .min(1, "Keranjang tidak boleh kosong"),
  subtotal: z.number().int().positive(),
  diskon: z.number().int().min(0),
  total: z.number().int().positive(),
  metodeBayar: z.enum(["TUNAI", "QRIS", "TRANSFER"]),
  dibayar: z.number().int().min(0),
  kembalian: z.number().int().min(0),
  pelangganId: z.string().optional(),
  sebagaiHutang: z.boolean().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = transaksiSchema.parse(body)

    if (data.sebagaiHutang && !data.pelangganId) {
      return NextResponse.json(
        { error: "Pilih pelanggan untuk hutang" },
        { status: 400 }
      )
    }

    // Cek stok
    for (const item of data.items) {
      const produk = await db.produk.findUnique({
        where: { id: item.produkId },
        select: { stok: true, nama: true, tokoId: true },
      })

      if (!produk) {
        return NextResponse.json(
          { error: `Produk ${item.namaProduk} tidak ditemukan` },
          { status: 404 }
        )
      }

      if (produk.tokoId !== session.tokoId) {
        return NextResponse.json(
          { error: "Produk tidak sesuai" },
          { status: 403 }
        )
      }

      if (produk.stok < item.jumlah) {
        return NextResponse.json(
          { error: `Stok ${produk.nama} tidak cukup (tersisa ${produk.stok})` },
          { status: 400 }
        )
      }
    }

    if (data.pelangganId) {
      const pelanggan = await db.pelanggan.findUnique({
        where: { id: data.pelangganId },
      })

      if (!pelanggan || pelanggan.tokoId !== session.tokoId) {
        return NextResponse.json(
          { error: "Pelanggan tidak ditemukan" },
          { status: 404 }
        )
      }
    }

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)

    const transaksiHariIni = await db.transaksi.count({
      where: {
        tokoId: session.tokoId,
        createdAt: { gte: todayStart, lte: todayEnd },
      },
    })

    const nomorStruk = generateNomorStruk(transaksiHariIni + 1)

    const transaksi = await db.$transaction(async (tx) => {
      const trx = await tx.transaksi.create({
        data: {
          tokoId: session.tokoId,
          userId: session.userId,
          pelangganId: data.pelangganId || null,
          nomorStruk,
          subtotal: data.subtotal,
          diskon: data.diskon,
          total: data.total,
          metodeBayar: data.metodeBayar,
          dibayar: data.sebagaiHutang ? 0 : data.dibayar,
          kembalian: data.sebagaiHutang ? 0 : data.kembalian,
          status: data.sebagaiHutang ? "HUTANG" : "SELESAI",
          items: {
            create: data.items.map((item) => ({
              produkId: item.produkId,
              namaProduk: item.namaProduk,
              hargaSatuan: item.hargaSatuan,
              hargaModal: item.hargaModal,
              jumlah: item.jumlah,
              subtotal: item.subtotal,
            })),
          },
        },
        include: { items: true },
      })

      if (data.sebagaiHutang && data.pelangganId) {
        await tx.hutang.create({
          data: {
            pelangganId: data.pelangganId,
            transaksiId: trx.id,
            jumlah: data.total,
            dibayar: 0,
            sisa: data.total,
            status: "BELUM_LUNAS",
          },
        })
      }

      for (const item of data.items) {
        await tx.produk.update({
          where: { id: item.produkId },
          data: { stok: { decrement: item.jumlah } },
        })
      }

      return trx
    })

    // Trigger WA alert (async, tidak block response)
    triggerAlertStok(session.tokoId, data.items.map((i) => i.produkId)).catch(
      (err) => console.error("Alert stok error:", err)
    )

    return NextResponse.json({
      success: true,
      transaksi: {
        id: transaksi.id,
        nomorStruk: transaksi.nomorStruk,
        total: transaksi.total,
        kembalian: transaksi.kembalian,
        sebagaiHutang: data.sebagaiHutang || false,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("Transaksi error:", error)
    return NextResponse.json(
      { error: "Gagal memproses transaksi" },
      { status: 500 }
    )
  }
}

// Helper — trigger alert stok kalau ada yang menipis/habis
async function triggerAlertStok(tokoId: string, produkIds: string[]) {
  const toko = await db.toko.findUnique({ where: { id: tokoId } })
  if (!toko?.waNotifAktif || !toko.waAlertStok || !toko.waNumber) return

  // Ambil produk yang baru saja transaksi
  const produkList = await db.produk.findMany({
    where: { id: { in: produkIds } },
  })

  for (const p of produkList) {
    let status: "habis" | "menipis" | null = null

    if (p.stok <= 0) status = "habis"
    else if (p.stok <= p.stokMinimal) status = "menipis"

    if (!status) continue

    // Kirim alert
    await sendWhatsApp({
      target: toko.waNumber,
      message: templateAlertStok({
        namaToko: toko.nama,
        produk: p.nama,
        stok: p.stok,
        satuan: p.satuan,
        status,
      }),
    })

    // Delay antar pesan biar tidak spam
    await new Promise((r) => setTimeout(r, 1000))
  }
}