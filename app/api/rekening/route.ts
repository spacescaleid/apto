import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"

// GET — List rekening aktif (untuk toko yang login)
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const rekening = await db.rekening.findMany({
      where: { aktif: true },
      orderBy: { urutan: "asc" },
      select: {
        id: true,
        bank: true,
        nomor: true,
        atasNama: true,
        catatan: true,
      },
    })

    return NextResponse.json({ rekening })
  } catch (error) {
    console.error("GET rekening error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}