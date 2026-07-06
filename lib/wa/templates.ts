import { formatRupiah, formatTanggal } from "@/lib/utils"

// ============================================
// LAPORAN HARIAN
// ============================================

interface LaporanHarianData {
  namaToko: string
  tanggal: Date
  totalPenjualan: number
  jumlahTransaksi: number
  estimasiProfit: number
  hutangBaru: number
  produkTerlaris: Array<{ nama: string; jumlah: number }>
  stokMenipis: Array<{ nama: string; stok: number; satuan: string }>
  stokHabis: Array<{ nama: string; satuan: string }>
}

export function templateLaporanHarian(data: LaporanHarianData): string {
  let msg = "📊 *LAPORAN HARIAN*\n"
  msg += data.namaToko + "\n"
  msg += formatTanggal(data.tanggal) + "\n\n"

  msg += "💰 *Ringkasan Penjualan*\n"
  msg += "• Total: " + formatRupiah(data.totalPenjualan) + "\n"
  msg += "• Transaksi: " + data.jumlahTransaksi + "x\n"
  msg += "• Estimasi Profit: " + formatRupiah(data.estimasiProfit) + "\n"

  if (data.hutangBaru > 0) {
    msg += "• Hutang Baru: " + formatRupiah(data.hutangBaru) + "\n"
  }

  if (data.produkTerlaris.length > 0) {
    msg += "\n🏆 *Terlaris Hari Ini*\n"
    data.produkTerlaris.slice(0, 3).forEach((p, i) => {
      msg += (i + 1) + ". " + p.nama + " (" + p.jumlah + "x)\n"
    })
  }

  if (data.stokHabis.length > 0) {
    msg += "\n🔴 *Stok Habis*\n"
    data.stokHabis.slice(0, 5).forEach((p) => {
      msg += "• " + p.nama + "\n"
    })
  }

  if (data.stokMenipis.length > 0) {
    msg += "\n🟡 *Stok Menipis*\n"
    data.stokMenipis.slice(0, 5).forEach((p) => {
      msg += "• " + p.nama + " (sisa " + p.stok + " " + p.satuan + ")\n"
    })
  }

  msg += "\n_Dikirim otomatis oleh Apto_"

  return msg
}

// ============================================
// ALERT STOK
// ============================================

interface AlertStokData {
  namaToko: string
  produk: string
  stok: number
  satuan: string
  status: "menipis" | "habis"
}

export function templateAlertStok(data: AlertStokData): string {
  const icon = data.status === "habis" ? "🔴" : "🟡"
  const label = data.status === "habis" ? "HABIS" : "MENIPIS"

  let msg = icon + " *STOK " + label + "*\n"
  msg += data.namaToko + "\n\n"
  msg += "Produk: *" + data.produk + "*\n"

  if (data.status === "habis") {
    msg += "Status: Sudah habis, segera restock"
  } else {
    msg += "Sisa: " + data.stok + " " + data.satuan + ", segera restock"
  }

  msg += "\n\n_Dikirim otomatis oleh Apto_"

  return msg
}

// ============================================
// TEST PESAN
// ============================================

interface TestPesanData {
  namaToko: string
}

export function templateTest(data: TestPesanData): string {
  let msg = "✅ *TEST NOTIFIKASI APTO*\n\n"
  msg += "Halo dari " + data.namaToko + "!\n\n"
  msg += "Notifikasi WhatsApp berhasil dikonfigurasi.\n"
  msg += "Kamu akan menerima:\n"
  msg += "• Laporan harian jam 21:00\n"
  msg += "• Alert stok habis/menipis\n\n"
  msg += "_Dikirim_ " + new Date().toLocaleString("id-ID")

  return msg
}

// ============================================
// OTP ADMIN
// ============================================

interface AdminOtpData {
  nama: string
  kode: string
  menit: number
}

export function templateAdminOtp(data: AdminOtpData): string {
  let msg = "🔐 *KODE LOGIN APTO ADMIN*\n\n"
  msg += "Halo " + data.nama + ",\n"
  msg += "Kode login kamu:\n\n"
  msg += "*" + data.kode + "*\n\n"
  msg += "⏰ Berlaku " + data.menit + " menit.\n"
  msg += "⚠️ JANGAN berikan kode ini ke siapapun.\n\n"
  msg += "Jika bukan kamu yang login, abaikan pesan ini."

  return msg
}

// ============================================
// OTP REGISTER TOKO (BARU)
// ============================================

interface RegisterOtpData {
  kode: string
  menit: number
}

export function templateRegisterOtp(data: RegisterOtpData): string {
  let msg = "🏪 *DAFTAR TOKO DI APTO*\n\n"
  msg += "Kode verifikasi kamu:\n\n"
  msg += "*" + data.kode + "*\n\n"
  msg += "⏰ Berlaku " + data.menit + " menit.\n"
  msg += "⚠️ JANGAN berikan kode ini ke siapapun.\n\n"
  msg += "Jika bukan kamu yang mendaftar, abaikan pesan ini.\n\n"
  msg += "_Dikirim otomatis oleh Apto_"

  return msg
}

// ============================================
// REMINDER EXPIRED
// ============================================

interface ReminderExpiredData {
  namaToko: string
  namaOwner: string
  sisaHari: number
  jatuhTempo: Date
  jenis: "H-7" | "H-3" | "H-1" | "H+0" | "H+1" | "H+3"
  supportWA: string
}

export function templateReminderExpired(data: ReminderExpiredData): string {
  const { namaToko, namaOwner, sisaHari, jatuhTempo, jenis, supportWA } = data

  let msg = ""

  if (jenis === "H-7") {
    msg += "📅 *Pengingat Langganan*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg +=
      "Langganan Apto untuk *" + namaToko + "* akan berakhir dalam *7 hari lagi* (" +
      formatTanggal(jatuhTempo) + ").\n\n"
    msg += "Silakan siapkan pembayaran Rp 50.000 untuk perpanjang.\n\n"
    msg += "💬 Hubungi admin: wa.me/" + supportWA + "\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  } else if (jenis === "H-3") {
    msg += "⏰ *Pengingat Langganan*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg +=
      "Langganan Apto untuk *" + namaToko + "* akan berakhir dalam *3 hari lagi*.\n\n"
    msg += "Segera transfer Rp 50.000 agar aplikasi tetap bisa dipakai.\n\n"
    msg += "💬 Hubungi admin: wa.me/" + supportWA + "\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  } else if (jenis === "H-1") {
    msg += "⚠️ *URGENT — Besok Berakhir*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg += "Langganan Apto untuk *" + namaToko + "* akan *berakhir BESOK*.\n\n"
    msg += "Setelah expired, aplikasi tidak bisa dipakai. Segera perpanjang sekarang!\n\n"
    msg += "💬 Chat admin: wa.me/" + supportWA + "\n"
    msg += "💰 Biaya: Rp 50.000\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  } else if (jenis === "H+0") {
    msg += "🔔 *Hari Ini Terakhir*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg += "Langganan Apto untuk *" + namaToko + "* berakhir *hari ini*.\n\n"
    msg +=
      "Masih ada waktu grace period 7 hari. Setelah itu, aplikasi akan terkunci.\n\n"
    msg += "💬 Chat admin: wa.me/" + supportWA + "\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  } else if (jenis === "H+1") {
    msg += "🔒 *Langganan Berakhir*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg +=
      "Langganan Apto untuk *" + namaToko + "* sudah *berakhir kemarin*.\n\n"
    msg +=
      "Aplikasi masih bisa dipakai dalam grace period 7 hari. Segera aktivasi ulang.\n\n"
    msg += "💬 Chat admin sekarang: wa.me/" + supportWA + "\n"
    msg += "💰 Biaya: Rp 50.000\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  } else if (jenis === "H+3") {
    msg += "🚨 *PERINGATAN — Aplikasi Akan Terkunci*\n\n"
    msg += "Halo " + namaOwner + ",\n\n"
    msg += "Langganan *" + namaToko + "* sudah lewat *3 hari*.\n\n"
    msg +=
      "Grace period tinggal *4 hari lagi*. Setelah itu, aplikasi akan *TERKUNCI* dan tidak bisa dipakai sama sekali.\n\n"
    msg += "Bayar sekarang untuk hindari gangguan operasional toko.\n\n"
    msg += "💬 Chat admin: wa.me/" + supportWA + "\n\n"
    msg += "_Dikirim otomatis oleh Apto_"
  }

  return msg
}

// ============================================
// DIGEST HARIAN (untuk admin)
// ============================================

interface AdminDigestData {
  namaAdmin: string
  tokosUrgent: Array<{ nama: string; sisaHari: number; telepon: string | null }>
  tokosExpired: Array<{ nama: string; sisaHari: number; telepon: string | null }>
  tokosBaru7Hari: number
  totalToko: number
  totalRevenue: number
}

export function templateAdminDigest(data: AdminDigestData): string {
  let msg = "☀️ *SELAMAT PAGI - APTO ADMIN*\n\n"
  msg += "Halo " + data.namaAdmin + ",\n\n"

  msg += "📊 *Ringkasan Bisnis*\n"
  msg += "• Total toko: " + data.totalToko + "\n"
  msg += "• Toko baru 7 hari: " + data.tokosBaru7Hari + "\n"
  msg += "• Revenue klien (all-time): " + formatRupiah(data.totalRevenue) + "\n"

  if (data.tokosUrgent.length > 0) {
    msg += "\n⚠️ *Perlu Dihubungi (Urgent)*\n"
    data.tokosUrgent.forEach((t) => {
      msg += "• " + t.nama + " (" + t.sisaHari + " hari lagi)"
      if (t.telepon) msg += " - " + t.telepon
      msg += "\n"
    })
  }

  if (data.tokosExpired.length > 0) {
    msg += "\n🔴 *Sudah Expired*\n"
    data.tokosExpired.slice(0, 10).forEach((t) => {
      msg += "• " + t.nama + " (lewat " + Math.abs(t.sisaHari) + " hari)"
      if (t.telepon) msg += " - " + t.telepon
      msg += "\n"
    })
    if (data.tokosExpired.length > 10) {
      msg += "_...dan " + (data.tokosExpired.length - 10) + " lainnya_\n"
    }
  }

  if (data.tokosUrgent.length === 0 && data.tokosExpired.length === 0) {
    msg += "\n✅ Semua toko aman, tidak ada yang perlu di-follow-up hari ini.\n"
  }

  msg += "\n👉 Buka admin: [URL_ADMIN]\n\n"
  msg += "_Dikirim otomatis setiap jam 08:00_"

  return msg
}