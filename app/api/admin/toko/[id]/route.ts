import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"
import { z } from "zod"

const updateSchema = z.object({
  nama: z.string().min(2).optional(),
  alamat: z.string().nullable().optional(),
  telepon: z.string().min(10).regex(/^[0-9]+$/).optional(),
  statusAktif: z.boolean().optional(),
  extendHari: z.number().int().positive().optional(),
  resetPinOwner: z.string().length(6).regex(/^\d+$/).optional(),
})

// GET — Detail toko
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const toko = await db.toko.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            nama: true,
            role: true,
            aktif: true,
            createdAt: true,
          },
          orderBy: [{ role: "asc" }, { nama: "asc" }],
        },
        _count: {
          select: {
            produk: { where: { aktif: true } },
            kategori: true,
            pelanggan: true,
            transaksi: true,
          },
        },
        pembayaranLangganan: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    })

    if (!toko) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      )
    }

    // Hitung total revenue estimasi
    const transaksi = await db.transaksi.findMany({
      where: { tokoId: id, status: "SELESAI" },
      select: { total: true },
    })

    const totalRevenue = transaksi.reduce((sum, t) => sum + t.total, 0)

    const now = new Date()
    const msPerDay = 1000 * 60 * 60 * 24
    const sisaHari = Math.ceil(
      (new Date(toko.jatuhTempo).getTime() - now.getTime()) / msPerDay
    )

    return NextResponse.json({
      toko: {
        id: toko.id,
        nama: toko.nama,
        alamat: toko.alamat,
        telepon: toko.telepon,
        tipeAkses: toko.tipeAkses,
        statusAktif: toko.statusAktif,
        tanggalDaftar: toko.tanggalDaftar,
        jatuhTempo: toko.jatuhTempo,
        gracePeriodHari: toko.gracePeriodHari,
        sisaHari,
        totalRevenue,
        counts: {
          produk: toko._count.produk,
          kategori: toko._count.kategori,
          pelanggan: toko._count.pelanggan,
          transaksi: toko._count.transaksi,
        },
        users: toko.users,
        riwayatAktivasi: toko.pembayaranLangganan.map((p) => ({
          id: p.id,
          jumlah: p.jumlah,
          kode: p.kode,
          digunakan: p.digunakan,
          digunakanAt: p.digunakanAt,
          createdAt: p.createdAt,
          catatan: p.catatan,
        })),
      },
    })
  } catch (error) {
    console.error("GET toko detail error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

// PUT — Update toko
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = updateSchema.parse(body)

    const existing = await db.toko.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      )
    }

    const updateData: {
      nama?: string
      alamat?: string | null
      telepon?: string
      statusAktif?: boolean
      jatuhTempo?: Date
      tipeAkses?: "TRIAL" | "AKTIF"
    } = {}

    if (data.nama) updateData.nama = data.nama.trim()

    if (data.alamat !== undefined) {
      updateData.alamat = data.alamat?.trim() || null
    }

    if (data.telepon) {
      let telepon = data.telepon.trim()
      if (telepon.startsWith("0")) telepon = "62" + telepon.slice(1)
      else if (telepon.startsWith("8")) telepon = "62" + telepon

      // Cek duplikat
      const duplicate = await db.toko.findFirst({
        where: { telepon, NOT: { id } },
      })
      if (duplicate) {
        return NextResponse.json(
          { error: "Nomor telepon sudah dipakai toko lain" },
          { status: 400 }
        )
      }
      updateData.telepon = telepon
    }

    if (typeof data.statusAktif === "boolean") {
      updateData.statusAktif = data.statusAktif
    }

    // Extend hari (manual, tanpa kode)
    if (data.extendHari) {
      const now = new Date()
      const baseDate =
        existing.jatuhTempo > now ? existing.jatuhTempo : now
      const newJatuhTempo = new Date(baseDate)
      newJatuhTempo.setDate(newJatuhTempo.getDate() + data.extendHari)
      updateData.jatuhTempo = newJatuhTempo
      updateData.tipeAkses = "AKTIF"
    }

    const toko = await db.toko.update({
      where: { id },
      data: updateData,
    })

    // Reset PIN owner
    if (data.resetPinOwner) {
      const { hashPin } = await import("@/lib/auth")

      const owner = await db.user.findFirst({
        where: { tokoId: id, role: "OWNER" },
      })

      if (owner) {
        await db.user.update({
          where: { id: owner.id },
          data: { pin: await hashPin(data.resetPinOwner) },
        })
      }
    }

    return NextResponse.json({ success: true, toko })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Update toko error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

// DELETE — Hapus toko permanen
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const existing = await db.toko.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      )
    }

    // Cascade delete akan hapus semua relasi
    await db.toko.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete toko error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}