import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const bayarSchema = z.object({
  jumlah: z.number().int().positive("Jumlah harus lebih dari 0"),
  catatan: z.string().optional(),
})

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const data = bayarSchema.parse(body)

    // Ambil hutang
    const hutang = await db.hutang.findUnique({
      where: { id },
      include: {
        pelanggan: true,
      },
    })

    if (!hutang || hutang.pelanggan.tokoId !== session.tokoId) {
      return NextResponse.json(
        { error: "Hutang tidak ditemukan" },
        { status: 404 }
      )
    }

    if (hutang.status === "LUNAS") {
      return NextResponse.json(
        { error: "Hutang sudah lunas" },
        { status: 400 }
      )
    }

    if (data.jumlah > hutang.sisa) {
      return NextResponse.json(
        { error: `Jumlah maksimal ${hutang.sisa}` },
        { status: 400 }
      )
    }

    // Update dalam transaction
    const result = await db.$transaction(async (tx) => {
      // Catat pembayaran
      await tx.pembayaranHutang.create({
        data: {
          hutangId: id,
          jumlah: data.jumlah,
          catatan: data.catatan?.trim() || null,
        },
      })

      // Update hutang
      const dibayarBaru = hutang.dibayar + data.jumlah
      const sisaBaru = hutang.jumlah - dibayarBaru
      const statusBaru = sisaBaru === 0 ? "LUNAS" : "BELUM_LUNAS"

      const updated = await tx.hutang.update({
        where: { id },
        data: {
          dibayar: dibayarBaru,
          sisa: sisaBaru,
          status: statusBaru,
        },
      })

      return updated
    })

    return NextResponse.json({
      success: true,
      hutang: result,
      lunas: result.status === "LUNAS",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("Bayar hutang error:", error)
    return NextResponse.json(
      { error: "Gagal memproses pembayaran" },
      { status: 500 }
    )
  }
}