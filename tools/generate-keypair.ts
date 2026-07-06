import { generateKeyPairSync } from "crypto"
import { writeFileSync } from "fs"

const { privateKey, publicKey } = generateKeyPairSync("ec", {
  namedCurve: "P-256",
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
})

writeFileSync("tools/private-key.pem", privateKey)
writeFileSync("tools/public-key.pem", publicKey)

console.log("=".repeat(60))
console.log("✅ Key pair generated!")
console.log("=".repeat(60))
console.log("")
console.log("📁 PRIVATE KEY (JANGAN COMMIT!):")
console.log("   tools/private-key.pem")
console.log("")
console.log("📁 PUBLIC KEY (boleh masuk .env):")
console.log("   tools/public-key.pem")
console.log("")
console.log("=".repeat(60))
console.log("PUBLIC KEY (copy ke .env sebagai LICENSE_PUBLIC_KEY):")
console.log("=".repeat(60))
console.log(publicKey)
console.log("=".repeat(60))