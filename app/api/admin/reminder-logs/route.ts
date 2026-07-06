import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const logs = await db.reminderLog.findMany({
      take: 30,
      orderBy: { createdAt: "desc" },
    })

    // Ambil nama toko
    const tokoIds = [...new Set(logs.map((l) => l.tokoId))]
    const tokos = await db.toko.findMany({
      where: { id: { in: tokoIds } },
      select: { id: true, nama: true },
    })

    const tokoMap = new Map(tokos.map((t) => [t.id, t.nama]))

    const logsWithNama = logs.map((log) => ({
      id: log.id,
      namaToko: tokoMap.get(log.tokoId) || "Unknown",
      jenis: log.jenis,
      status: log.status,
      targetWA: log.targetWA,
      errorMsg: log.errorMsg,
      createdAt: log.createdAt,
    }))

    return NextResponse.json({ logs: logsWithNama })
  } catch (error) {
    console.error("GET reminder logs error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}