import { SignJWT, importPKCS8 } from "jose"
import { readFileSync, writeFileSync } from "fs"
import { createHash } from "crypto"
import readline from "readline"

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function ask(question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, resolve))
}

async function main() {
  console.log("=".repeat(60))
  console.log("🔑 APTO LICENSE GENERATOR")
  console.log("=".repeat(60))
  console.log("")

  const privateKeyPem = readFileSync("tools/private-key.pem", "utf-8")
  const privateKey = await importPKCS8(privateKeyPem, "ES256")

  const tokoId = await ask("📌 Toko ID (dari database): ")
  const tokoNama = await ask("🏪 Nama toko: ")
  const durasiStr = await ask("📅 Durasi (hari, default 30): ")

  const durasi = parseInt(durasiStr) || 30

  const now = new Date()
  const expired = new Date(now.getTime() + durasi * 24 * 60 * 60 * 1000)

  const license = await new SignJWT({
    tid: tokoId,
    toko: tokoNama,
    iat: Math.floor(now.getTime() / 1000),
    exp: Math.floor(expired.getTime() / 1000),
    dur: durasi,
    thash: createHash("sha256").update(tokoId).digest("hex").slice(0, 16),
  })
    .setProtectedHeader({ alg: "ES256" })
    .sign(privateKey)

  console.log("")
  console.log("=".repeat(60))
  console.log("✅ LICENSE GENERATED")
  console.log("=".repeat(60))
  console.log("Toko ID    :", tokoId)
  console.log("Nama Toko  :", tokoNama)
  console.log("Issued     :", now.toISOString())
  console.log("Expired    :", expired.toISOString())
  console.log("Durasi     :", durasi, "hari")
  console.log("-".repeat(60))
  console.log("LICENSE KEY:")
  console.log("-".repeat(60))
  console.log(license)
  console.log("=".repeat(60))
  console.log("")
  console.log("📱 Copy license key di atas, kirim ke klien via WhatsApp.")
  console.log("")

  const historyFile = "tools/license-history.json"
  let history: Array<{
    tokoId: string
    tokoNama: string
    issued: string
    expired: string
    durasi: number
    license: string
  }> = []

  try {
    history = JSON.parse(readFileSync(historyFile, "utf-8"))
  } catch {
    // File belum ada, biarkan array kosong
  }

  history.push({
    tokoId,
    tokoNama,
    issued: now.toISOString(),
    expired: expired.toISOString(),
    durasi,
    license,
  })

  writeFileSync(historyFile, JSON.stringify(history, null, 2))
  console.log("💾 Saved to tools/license-history.json")

  rl.close()
}

main().catch((err) => {
  console.error("❌ Error:", err.message)
  rl.close()
  process.exit(1)
})