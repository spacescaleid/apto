const FONNTE_URL = "https://api.fonnte.com/send"

interface SendMessageParams {
  target: string
  message: string
}

export async function sendWhatsApp({ target, message }: SendMessageParams) {
  const token = process.env.FONNTE_TOKEN

  console.log("========== SEND WA ==========")
  console.log("Token (5 char):", token?.substring(0, 5) + "...")
  console.log("Token length:", token?.length)
  console.log("Target awal:", target)

  if (!token) {
    console.warn("FONNTE_TOKEN not set, skipping WA")
    return { success: false, error: "Token not configured" }
  }

  // Normalisasi nomor: 08xx -> 628xx
  let phoneNumber = target.replace(/[^\d]/g, "")
  if (phoneNumber.startsWith("0")) {
    phoneNumber = "62" + phoneNumber.slice(1)
  } else if (phoneNumber.startsWith("62")) {
    // sudah benar
  } else if (phoneNumber.startsWith("8")) {
    phoneNumber = "62" + phoneNumber
  }

  console.log("Target akhir (normalized):", phoneNumber)
  console.log("=============================")

  try {
    const formData = new URLSearchParams()
    formData.append("target", phoneNumber)
    formData.append("message", message)
    formData.append("countryCode", "62")

    const res = await fetch(FONNTE_URL, {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    })

    const data = await res.json()

    console.log("========== FONNTE RESPONSE ==========")
    console.log("Full response:", JSON.stringify(data, null, 2))
    console.log("=====================================")

    if (!data.status) {
      return {
        success: false,
        error: data.reason || "Gagal kirim",
      }
    }

    return { success: true, data }
  } catch (error) {
    console.error("Fonnte error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}