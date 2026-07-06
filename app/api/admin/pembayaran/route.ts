import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"

export async function GET(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const statusFilter = searchParams.get("status") // "PENDING_REVIEW" | "ALL"

    const pembayaran = await db.pembayaranLangganan.findMany({
      where:
        statusFilter && statusFilter !== "ALL"
          ? { status: statusFilter as "PENDING_REVIEW" | "DIKONFIRMASI" | "DIGUNAKAN" | "DITOLAK" }
          : undefined,
      include: {
        toko: {
          select: {
            id: true,
            nama: true,
            telepon: true,
          },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
    })

    return NextResponse.json({ pembayaran })
  } catch (error) {
    console.error("GET admin pembayaran error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}