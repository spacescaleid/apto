import { NextResponse } from "next/server"
import { clearSession } from "@/lib/auth"

export async function POST() {
  await clearSession()

  const response = NextResponse.json({ success: true })
  // Cabut penanda sandbox demo supaya browser kembali ke mode normal.
  response.cookies.delete("apto-demo")

  return response
}
