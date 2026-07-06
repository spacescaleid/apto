import { NextResponse } from "next/server"
import { getAdminSession } from "@/lib/adminAuth"

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Panggil endpoint cron internal
    const cronSecret = process.env.CRON_SECRET
    if (!cronSecret) {
      return NextResponse.json(
        { error: "CRON_SECRET tidak diset di server" },
        { status: 500 }
      )
    }

    const url = new URL("/api/cron/reminder", request.url)
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "x-cron-secret": cronSecret,
      },
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(
        { error: data.error || "Gagal jalankan reminder" },
        { status: 500 }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Run reminder error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}