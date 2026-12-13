import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  await prisma.reminderLog.deleteMany()
  await prisma.admin.deleteMany()
  await prisma.rekening.deleteMany()
  await prisma.itemTransaksi.deleteMany()
  await prisma.pembayaranHutang.deleteMany()
  await prisma.hutang.deleteMany()
  await prisma.transaksi.deleteMany()
  await prisma.pelanggan.deleteMany()
  await prisma.produk.deleteMany()
  await prisma.kategori.deleteMany()
  await prisma.user.deleteMany()
  await prisma.pembayaranLangganan.deleteMany()
  await prisma.toko.deleteMany()

  // ============================================
  // ADMIN
  // ============================================
  await prisma.admin.create({
    data: {
      nama: "Admin Apto",
      username: "admin",
      password: await bcrypt.hash("admin12345", 10),
    },
  })
  console.log("✓ Admin dibuat (username: admin, password: admin12345)")

  // ============================================
  // REKENING
  // ============================================
  await prisma.rekening.createMany({
    data: [
      {
        bank: "BCA",
        nomor: "1234567890",
        atasNama: "Nama Lengkap Kamu",
        urutan: 1,
        aktif: true,
      },
      {
        bank: "BRI",
        nomor: "0987654321",
        atasNama: "Nama Lengkap Kamu",
        urutan: 2,
        aktif: true,
      },
    ],
  })
  console.log("✓ Rekening default dibuat (2 bank)")

  // ============================================
  // TOKO DEMO
  // ============================================
  const toko = await prisma.toko.create({
    data: {
      nama: "Warung Bu Sari",
      alamat: "Jl. Merdeka No. 45, Jakarta",
      telepon: "6281234567890",
      tipeAkses: "TRIAL",
      statusAktif: true,
      // Akun demo: 10 tahun, biar showcase portfolio tidak pernah kedaluwarsa
      jatuhTempo: new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000),
      waNumber: "6281234567890",
    },
  })

  await prisma.user.create({
    data: {
      tokoId: toko.id,
      nama: "Bu Sari",
      pin: await bcrypt.hash("111111", 10),
      role: "OWNER",
    },
  })

  await prisma.user.create({
    data: {
      tokoId: toko.id,
      nama: "Kasir 1",
      pin: await bcrypt.hash("222222", 10),
      role: "KASIR",
    },
  })

  console.log("✓ Toko demo dibuat (login: 6281234567890 + PIN 111111)")

  // ============================================
  // KATEGORI
  // ============================================
  const kategoriData = [
    { nama: "Makanan", urutan: 1 },
    { nama: "Minuman", urutan: 2 },
    { nama: "Snack", urutan: 3 },
    { nama: "Rokok", urutan: 4 },
    { nama: "Sembako", urutan: 5 },
    { nama: "Kebutuhan Rumah", urutan: 6 },
  ]

  const kategoris: Record<string, string> = {}
  for (const k of kategoriData) {
    const created = await prisma.kategori.create({
      data: { tokoId: toko.id, ...k },
    })
    kategoris[k.nama] = created.id
  }

  // ============================================
  // PRODUK
  // ============================================
  const produkData = [
    { nama: "Indomie Goreng", harga: 3500, hargaModal: 2800, stok: 48, kategori: "Makanan" },
    { nama: "Indomie Kuah Soto", harga: 3500, hargaModal: 2800, stok: 36, kategori: "Makanan" },
    { nama: "Telor Ayam", harga: 2500, hargaModal: 2000, stok: 100, kategori: "Makanan", satuan: "butir" },
    { nama: "Aqua 600ml", harga: 4000, hargaModal: 3000, stok: 3, kategori: "Minuman" },
    { nama: "Aqua 1500ml", harga: 7000, hargaModal: 5500, stok: 24, kategori: "Minuman" },
    { nama: "Teh Botol Sosro", harga: 5000, hargaModal: 3800, stok: 24, kategori: "Minuman" },
    { nama: "Chitato 68g", harga: 10000, hargaModal: 8000, stok: 20, kategori: "Snack" },
    { nama: "Oreo", harga: 6000, hargaModal: 4500, stok: 24, kategori: "Snack" },
    { nama: "Surya 16 (Bungkus)", harga: 28000, hargaModal: 25000, stok: 20, kategori: "Rokok", satuan: "bungkus" },
    { nama: "Surya Batangan", harga: 2000, hargaModal: 1560, stok: 100, kategori: "Rokok", satuan: "batang" },
    { nama: "Beras Premium 1kg", harga: 15000, hargaModal: 12000, stok: 25, kategori: "Sembako", satuan: "kg" },
    { nama: "Gula Pasir 1kg", harga: 16000, hargaModal: 14000, stok: 4, kategori: "Sembako", satuan: "kg" },
    { nama: "Minyak Goreng 1L", harga: 18000, hargaModal: 15000, stok: 15, kategori: "Sembako" },
    { nama: "Sabun Lifebuoy", harga: 4000, hargaModal: 3000, stok: 30, kategori: "Kebutuhan Rumah" },
    { nama: "Rinso Sachet", harga: 1500, hargaModal: 1000, stok: 50, kategori: "Kebutuhan Rumah", satuan: "sachet" },
  ]

  for (const p of produkData) {
    await prisma.produk.create({
      data: {
        tokoId: toko.id,
        kategoriId: kategoris[p.kategori],
        nama: p.nama,
        harga: p.harga,
        hargaModal: p.hargaModal,
        stok: p.stok,
        satuan: p.satuan || "pcs",
      },
    })
  }

  console.log(`✓ ${produkData.length} produk dibuat`)

  // ============================================
  // PELANGGAN
  // ============================================
  await prisma.pelanggan.create({
    data: { tokoId: toko.id, nama: "Pak Budi", telepon: "081234567891" },
  })
  await prisma.pelanggan.create({
    data: { tokoId: toko.id, nama: "Bu Rini", telepon: "081234567892" },
  })

  console.log("")
  console.log("═══════════════════════════════════════")
  console.log("✅ Seed selesai!")
  console.log("═══════════════════════════════════════")
  console.log("")
  console.log("🔑 Login Toko:")
  console.log("   WA: 081234567890 (atau 6281234567890)")
  console.log("   Owner PIN: 111111")
  console.log("   Kasir PIN: 222222")
  console.log("")
  console.log("🔐 Login Admin:")
  console.log("   Username: admin")
  console.log("   Password: admin12345")
  console.log("")
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })