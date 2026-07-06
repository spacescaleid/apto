import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { sendWhatsApp } from "@/lib/wa/fonnte"
import { templateTest } from "@/lib/wa/templates"

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "OWNER") {
      return NextResponse.json(
        { error: "Hanya pemilik yang bisa test WA" },
        { status: 403 }
      )
    }

    const toko = await db.toko.findUnique({
      where: { id: session.tokoId },
    })

    if (!toko?.waNumber) {
      return NextResponse.json(
        { error: "Nomor WhatsApp belum diatur" },
        { status: 400 }
      )
    }

    const result = await sendWhatsApp({
      target: toko.waNumber,
      message: templateTest({ namaToko: toko.nama }),
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Gagal kirim WA" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("WA test error:", error)
    return NextResponse.json({ error: "Gagal kirim" }, { status: 500 })
  }
}