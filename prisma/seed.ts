import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import { randomBytes } from "crypto"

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
  // Password admin diambil dari ADMIN_PASSWORD kalau ada. Tanpa itu, dibuat
  // acak dan dicetak sekali, supaya tidak pernah ada password default publik.
  const adminPassword =
    process.env.ADMIN_PASSWORD || randomBytes(9).toString("base64url")
  await prisma.admin.create({
    data: {
      nama: "Admin Apto",
      username: "admin",
      password: await bcrypt.hash(adminPassword, 10),
    },
  })
  console.log("✓ Admin dibuat (username: admin)")
  if (process.env.ADMIN_PASSWORD) {
    console.log("  Password diambil dari ADMIN_PASSWORD")
  } else {
    console.log(`  Password acak: ${adminPassword}`)
    console.log("  Simpan sekarang, tidak akan ditampilkan lagi.")
  }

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
  const pelangganBudi = await prisma.pelanggan.create({
    data: { tokoId: toko.id, nama: "Pak Budi", telepon: "081234567891" },
  })
  await prisma.pelanggan.create({
    data: { tokoId: toko.id, nama: "Bu Rini", telepon: "081234567892" },
  })

  // ============================================
  // TRANSAKSI DEMO (biar laporan & grafik tidak kosong)
  // ============================================
  const owner = await prisma.user.findFirstOrThrow({
    where: { tokoId: toko.id, role: "OWNER" },
  })
  const semuaProduk = await prisma.produk.findMany({ where: { tokoId: toko.id } })

  const pick = (nama: string) => {
    const p = semuaProduk.find((x) => x.nama === nama)
    if (!p) throw new Error(`Produk seed tidak ditemukan: ${nama}`)
    return p
  }

  // 7 hari ke belakang, jumlah transaksi bervariasi supaya grafik terlihat wajar
  const polaHarian = [4, 6, 3, 7, 5, 8, 6]
  const menu = [
    "Indomie Goreng",
    "Teh Botol Sosro",
    "Chitato 68g",
    "Aqua 600ml",
    "Surya Batangan",
    "Gula Pasir 1kg",
  ]

  let nomorUrut = 1
  for (let hari = 0; hari < polaHarian.length; hari++) {
    const tanggal = new Date()
    tanggal.setDate(tanggal.getDate() - (polaHarian.length - 1 - hari))

    for (let t = 0; t < polaHarian[hari]; t++) {
      const jam = 8 + ((t * 2) % 12)
      tanggal.setHours(jam, (t * 7) % 60, 0, 0)

      // Ambil 1-3 produk per transaksi
      const jumlahItem = 1 + (t % 3)
      const dipilih = []
      for (let i = 0; i < jumlahItem; i++) {
        const produk = pick(menu[(t + i) % menu.length])
        const qty = 1 + ((t + i) % 2)
        dipilih.push({
          produk,
          qty,
          subtotal: produk.harga * qty,
        })
      }

      const subtotal = dipilih.reduce((s, d) => s + d.subtotal, 0)
      const metode = t % 3 === 0 ? "QRIS" : t % 2 === 0 ? "TRANSFER" : "TUNAI"
      const dibayar = Math.ceil(subtotal / 5000) * 5000

      const trx = await prisma.transaksi.create({
        data: {
          tokoId: toko.id,
          userId: owner.id,
          nomorStruk: `TRX-DEMO-${String(nomorUrut).padStart(4, "0")}`,
          subtotal,
          diskon: 0,
          total: subtotal,
          metodeBayar: metode,
          dibayar,
          kembalian: dibayar - subtotal,
          status: "SELESAI",
          createdAt: tanggal,
          items: {
            create: dipilih.map((d) => ({
              produkId: d.produk.id,
              namaProduk: d.produk.nama,
              hargaSatuan: d.produk.harga,
              hargaModal: d.produk.hargaModal,
              jumlah: d.qty,
              subtotal: d.subtotal,
            })),
          },
        },
      })

      // Kurangi stok sesuai penjualan demo
      for (const d of dipilih) {
        await prisma.produk.update({
          where: { id: d.produk.id },
          data: { stok: { decrement: d.qty } },
        })
      }

      nomorUrut++
    }
  }

  console.log(`✓ ${nomorUrut - 1} transaksi demo dibuat (7 hari terakhir)`)

  // ============================================
  // SATU HUTANG DEMO
  // ============================================
  const produkHutang = pick("Beras Premium 1kg")
  const nominalHutang = produkHutang.harga * 2

  const trxHutang = await prisma.transaksi.create({
    data: {
      tokoId: toko.id,
      userId: owner.id,
      pelangganId: pelangganBudi.id,
      nomorStruk: "TRX-DEMO-HUTANG",
      subtotal: nominalHutang,
      diskon: 0,
      total: nominalHutang,
      metodeBayar: "TUNAI",
      dibayar: 0,
      kembalian: 0,
      status: "HUTANG",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            produkId: produkHutang.id,
            namaProduk: produkHutang.nama,
            hargaSatuan: produkHutang.harga,
            hargaModal: produkHutang.hargaModal,
            jumlah: 2,
            subtotal: nominalHutang,
          },
        ],
      },
    },
  })

  await prisma.hutang.create({
    data: {
      pelangganId: pelangganBudi.id,
      transaksiId: trxHutang.id,
      jumlah: nominalHutang,
      dibayar: 0,
      sisa: nominalHutang,
      status: "BELUM_LUNAS",
    },
  })

  console.log("✓ 1 hutang demo dibuat (Pak Budi)")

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
  console.log("   Password: lihat output di atas")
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