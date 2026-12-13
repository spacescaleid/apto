// Pendaftaran toko baru ditutup secara default supaya deployment showcase
// tidak kemasukan data sampah. Buka lagi dengan ALLOW_REGISTRATION=true.
export function isRegistrationOpen(): boolean {
  return process.env.ALLOW_REGISTRATION === "true"
}
