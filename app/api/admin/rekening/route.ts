import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getAdminSession } from "@/lib/adminAuth"
import { z } from "zod"

const createSchema = z.object({
  bank: z.string().min(1),
  nomor: z.string().min(5),
  atasNama: z.string().min(2),
  catatan: z.string().optional(),
})

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const rekening = await db.rekening.findMany({
      orderBy: [{ aktif: "desc" }, { urutan: "asc" }],
    })

    return NextResponse.json({ rekening })
  } catch (error) {
    console.error("GET rekening error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = createSchema.parse(body)

    const maxUrutan = await db.rekening.aggregate({
      _max: { urutan: true },
    })

    const rekening = await db.rekening.create({
      data: {
        bank: data.bank.trim(),
        nomor: data.nomor.trim(),
        atasNama: data.atasNama.trim(),
        catatan: data.catatan?.trim() || null,
        urutan: (maxUrutan._max.urutan || 0) + 1,
        aktif: true,
      },
    })

    return NextResponse.json({ success: true, rekening })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error("Create rekening error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}