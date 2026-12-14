# Apto — Aplikasi Kasir & Stok untuk UMKM

Aplikasi point-of-sale (POS) berbasis web untuk warung dan toko kecil: kasir, stok, hutang pelanggan, laporan penjualan, dan panel operator untuk mengelola banyak toko.

Dibangun dengan **Next.js 16 (App Router)**, **Prisma**, **PostgreSQL**, dan **Tailwind CSS**. Antarmuka dioptimalkan untuk layar sentuh, sehingga nyaman dipakai di tablet maupun ponsel.

**Demo live:** https://apto-nine.vercel.app

> Deployment publik ini memakai **mode demo**. Akun contoh bisa mencoba semua fitur, tetapi perubahannya hanya tersimpan di browser pengunjung dan tidak pernah menyentuh database. Lihat bagian [Mode demo](#mode-demo-sandbox).

---

## Daftar isi

- [Fitur](#fitur)
- [Tumpukan teknologi](#tumpukan-teknologi)
- [Arsitektur](#arsitektur)
- [Struktur proyek](#struktur-proyek)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Variabel lingkungan](#variabel-lingkungan)
- [Akun demo](#akun-demo)
- [Mode demo (sandbox)](#mode-demo-sandbox)
- [Model data](#model-data)
- [API](#api)
- [Deploy](#deploy)
- [Batasan yang diketahui](#batasan-yang-diketahui)

---

## Fitur

### Aplikasi toko (POS)

- **Kasir** — cari atau scan barcode, filter kategori, keranjang, hitung kembalian, pilih metode bayar (tunai, QRIS, transfer), dan cetak nomor struk.
- **Stok** — daftar produk dengan status aman/menipis/habis, tambah dan edit produk, penerimaan barang masuk, serta penghapusan lunak (`aktif = false`).
- **Hutang pelanggan** — catat transaksi sebagai hutang, riwayat pembayaran bertahap, dan status lunas otomatis saat sisa mencapai nol.
- **Laporan** — ringkasan penjualan, HPP, estimasi profit, dan margin per periode (hari ini, kemarin, 7 hari, 30 hari), produk terlaris, grafik penjualan harian, dan penjualan per kategori.
- **Pengaturan** — info toko, kelola kasir, kategori, notifikasi WhatsApp, lisensi, dan status langganan.

### Akses & keamanan

- Login toko dengan **nomor telepon + PIN 6 digit**. PIN disimpan sebagai hash bcrypt, bukan teks biasa.
- Sesi **JWT httpOnly** di cookie `apto-session`, berlaku 7 hari.
- Peran `OWNER` dan `KASIR`. Operasi tulis pada produk, kategori, dan pengguna dibatasi untuk `OWNER`.
- Setiap query difilter `tokoId` dari sesi, sehingga data antar toko terisolasi.
- Proteksi lisensi: toko yang melewati jatuh tempo + masa tenggang diarahkan ke `/expired`.

### Panel operator

- Dashboard seluruh toko klien beserta status langganan dan sisa hari.
- Verifikasi pembayaran langganan dari toko.
- Kelola rekening tujuan transfer.
- Kelola akun admin (username + password bcrypt).
- Reminder dan digest harian (opsional lewat WhatsApp).

---

## Tumpukan teknologi

| Lapisan | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Server Components) |
| Bahasa | TypeScript |
| Database | PostgreSQL (Neon di production) |
| ORM | Prisma 6 |
| Autentikasi | `jose` (JWT), `bcryptjs` |
| State klien | TanStack Query 5, Zustand 5 |
| UI | Tailwind CSS 3, Lucide Icons, Sonner (toast) |
| Grafik | Recharts 3 |
| Validasi | Zod |

---

## Arsitektur

```
                       ┌───────────────────────────┐
   Browser  ──────────▶ │  proxy.ts (Next 16 proxy) │  cek cookie + lisensi
                       └───────────┬───────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │  App Router                  │
                    │  ├─ (auth)  login, register   │
                    │  ├─ (pos)   kasir, stok, ...  │
                    │  └─ admin   panel operator    │
                    └──────────────┬───────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │  Route Handlers /api/**       │
                    │  validasi Zod + cek sesi      │
                    └──────────────┬───────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │  Prisma → PostgreSQL          │
                    └──────────────────────────────┘
```

Catatan penting:

- `proxy.ts` adalah konvensi baru Next.js 16, pengganti `middleware.ts`. Proxy **selalu** berjalan di runtime Node.
- Halaman POS memeriksa lisensi di `app/(pos)/layout.tsx` lewat `lib/lock/lockLogic.ts` (`checkTokoAccess`), bukan `fetch` ke URL sendiri. Pola lama itu rapuh di serverless.
- Semua data POS diambil klien lewat `/api/**`. Satu jalur data, sehingga lapisan sandbox demo otomatis berlaku di semua halaman.

---

## Struktur proyek

```
app/
├─ (auth)/              login, register
├─ (pos)/               layout POS + kasir, stok, hutang, laporan, pengaturan, bayar
├─ admin/               panel operator
├─ api/                 route handlers (auth, produk, transaksi, laporan, admin, ...)
├─ expired/             halaman saat lisensi berakhir
└─ preview/             halaman showcase komponen UI (publik, statis)

components/
├─ auth/                LoginForm, PinInput, Numpad, RegisterForm, DemoAccount
├─ kasir/               KasirView, Keranjang, ModalBayar, ProdukCard, ...
├─ stok/                StokView, FormProduk, ModalTambahProduk, ...
├─ hutang/              HutangView, ModalDetailHutang, ModalBayarHutang
├─ laporan/             LaporanView, GrafikPenjualan, GrafikKategori, ...
├─ pengaturan/          PengaturanView, KelolaKasir, PengaturanWa, InfoLisensi
├─ admin/               AdminDashboard, KelolaAdmin, PembayaranPanel
├─ demo/                DemoSandbox, DemoBadge
└─ ui/                  primitives (Button, Input, Modal, Toast, Skeleton, ...)

lib/
├─ auth.ts              sesi toko (JWT + cookie)
├─ adminAuth.ts         sesi admin + hash password
├─ jwtSecret.ts         pembacaan JWT_SECRET (gagal keras di production)
├─ db.ts                Prisma client singleton
├─ lock/lockLogic.ts    pemeriksaan status toko
├─ license/checker.ts   verifikasi lisensi bertanda tangan (EC)
├─ features.ts          flag ALLOW_REGISTRATION
├─ wa/                  pengiriman WhatsApp + template pesan
└─ demo/                lapisan sandbox demo (types, store, apply, handler)

prisma/
├─ schema.prisma        skema database
└─ seed.ts              data demo (toko, produk, 39 transaksi, 1 hutang)
```

---

## Menjalankan secara lokal

Prasyarat: **Node.js 20+**, **npm**, dan database **PostgreSQL** (lokal atau Neon).

```bash
# 1. Dependensi
npm install

# 2. Salin template env, lalu isi DATABASE_URL
cp .env.example .env

# 3. Buat tabel dari skema
npx prisma db push

# 4. Isi data demo
npm run db:seed

# 5. Jalankan
npm run dev
```

Buka http://localhost:3000.

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | `prisma generate` + build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:push` | Sinkronisasi skema ke database |
| `npm run db:seed` | Isi ulang data demo (menghapus data lama) |
| `npm run db:studio` | Prisma Studio (lokal saja) |

---

## Variabel lingkungan

| Nama | Wajib | Keterangan |
|---|:---:|---|
| `DATABASE_URL` | ya | Connection string PostgreSQL. Di Neon gunakan yang **pooled** dan tambahkan `?sslmode=require&pgbouncer=true`. |
| `JWT_SECRET` | ya | Random minimal 32 karakter. Tanpa ini aplikasi menolak melayani sesi di production. |
| `INTERNAL_API_KEY` | ya | Untuk endpoint internal (`/api/internal/lock-check`). |
| `NEXT_PUBLIC_APP_NAME` | tidak | Nama aplikasi, default `Apto`. |
| `NEXT_PUBLIC_APP_VERSION` | tidak | Versi yang ditampilkan. |
| `NEXT_PUBLIC_SUPPORT_WA` | tidak | Nomor dukungan. |
| `ALLOW_REGISTRATION` | tidak | `true` membuka pendaftaran toko. Default mati. |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNT` | tidak | `false` menyembunyikan kartu akun contoh. |
| `DEMO_PHONE` | tidak | Nomor yang mendapat sandbox demo. Default `6281234567890`. |
| `ADMIN_PASSWORD` | tidak | Dipakai `db:seed` sebagai password admin. Tanpa ini password dibuat acak dan dicetak sekali. |
| `CRON_SECRET` | tidak | Header `x-cron-secret` untuk `/api/cron/reminder`. |
| `FONNTE_TOKEN` | tidak | Token WhatsApp. Kosongkan untuk mematikan notifikasi. |
| `LICENSE_PUBLIC_KEY` | tidak | Public key EC untuk fitur lisensi. |

Generate secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> `.env` dan seluruh variannya sudah masuk `.gitignore`. Jangan pernah commit berisi kredensial.

---

## Akun demo

Setelah `npm run db:seed`:

| Peran | Login |
|---|---|
| Toko — owner | `081234567890` / PIN `111111` |
| Toko — kasir | `081234567890` / PIN `222222` |
| Panel admin | `admin` / password dari output seed atau `ADMIN_PASSWORD` |

Toko demo `Warung Bu Sari` diset berlaku 10 tahun supaya showcase tidak kedaluwarsa. Data awalnya: 15 produk, 6 kategori, 2 pelanggan, 39 transaksi 7 hari terakhir, dan 1 hutang.

---

## Mode demo (sandbox)

Aplikasi ini dipakai sebagai showcase portfolio, dan akun demo sengaja berperan `OWNER` agar pengunjung bisa mencoba semua fitur. Supaya data tidak bisa dirusak, dipasang lapisan sandbox per browser.

**Alurnya:**

1. Login dengan nomor `DEMO_PHONE` memasang cookie `apto-demo=1`. Cookie ini **non-httpOnly** karena hanya menandai UI; otorisasi tetap pada JWT httpOnly.
2. `components/demo/DemoSandbox.tsx` memotong `window.fetch`:
   - `GET` produk, kategori, pelanggan, toko, user, pengaturan WA, dan laporan tetap memanggil server, lalu hasilnya **ditimpa** lapisan `localStorage` key `apto-demo-sandbox`.
   - `POST/PUT/DELETE` untuk data toko **dijawab lokal** dengan bentuk JSON yang sama, tanpa jaringan.
   - Endpoint berefek samping (`/api/pembayaran` yang menulis file, `/api/wa/*` yang mengirim pesan, `/api/license/activate`) hanya dibalas `{ success: true }`.
3. Transaksi demo diberi nomor struk `DEMO-YYYYMMDD-NNN` dan dihitung aditif ke laporan.
4. Banner "Mode demo" punya tombol **Reset** yang menghapus lapisan dan memuat ulang.
5. Logout mencabut cookie demo dan menghapus seluruh lapisan sandbox.

**Konsekuensinya:**

- Perubahan pengunjung hilang bila cache atau `localStorage` dibersihkan. Itu bagian dari desain.
- Angka laporan demo adalah penjumlahan transaksi overlay di atas angka server. Total dan jumlah transaksi akurat; margin bisa sedikit berbeda dari perhitungan server murni.
- Untuk menonaktifkan fitur demo: set `NEXT_PUBLIC_SHOW_DEMO_ACCOUNT=false` dan jangan bagikan nomor demo.

---

## Model data

| Model | Fungsi |
|---|---|
| `Toko` | Tenant utama: identitas, masa berlaku, status langganan, konfigurasi WA, lisensi. |
| `User` | Pengguna toko, PIN hash, peran `OWNER`/`KASIR`. |
| `Kategori` | Kategori produk per toko, unik per `[tokoId, nama]`. |
| `Produk` | Barang dagangan: harga, HPP, stok, stok minimal, barcode, satuan. |
| `Transaksi` / `ItemTransaksi` | Nota penjualan dan rincian barisnya. |
| `Pelanggan` | Pelanggan toko, dipakai untuk hutang. |
| `Hutang` / `PembayaranHutang` | Piutang dan pembayaran bertahap. |
| `PembayaranLangganan` | Bukti transfer langganan toko ke operator. |
| `Rekening` | Rekening tujuan pembayaran (global, bukan per toko). |
| `Admin` | Akun operator panel admin. |
| `ReminderLog` | Riwayat pengiriman pengingat. |

Enum: `TipeAkses`, `Role`, `MetodeBayar`, `StatusTransaksi`, `StatusHutang`, `StatusPembayaranLangganan`.

---

## API

Semua route memakai prefix `/api`. GET memerlukan sesi; penulisan data toko biasanya memerlukan peran `OWNER`.

| Area | Endpoint |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/register` |
| Admin | `POST /api/admin/login`, `POST /api/admin/logout`, `/api/admin/toko`, `/api/admin/users`, `/api/admin/pembayaran`, `/api/admin/rekening`, `/api/admin/reminder-logs`, `/api/admin/run-reminder`, `/api/admin/generate-kode` |
| Produk | `GET/POST /api/produk`, `PUT/DELETE /api/produk/[id]`, `POST /api/stok` |
| Kategori | `GET/POST /api/kategori`, `PUT/DELETE /api/kategori/[id]` |
| Penjualan | `POST /api/transaksi`, `GET /api/laporan?periode=` |
| Hutang | `GET/POST /api/pelanggan`, `GET /api/pelanggan/[id]`, `POST /api/hutang/[id]/bayar` |
| Toko | `GET/PUT /api/toko`, `GET/POST /api/user`, `PUT /api/user/[id]`, `GET /api/wa/settings`, `PUT /api/wa/settings` |
| Lisensi | `POST /api/license/activate`, `GET /api/internal/lock-check` |
| Cron | `GET /api/cron/reminder` (header `x-cron-secret`) |

Bentuk error seragam: `{ "error": "pesan" }`. Status `402` berarti lisensi toko berakhir.

---

## Deploy

Production berjalan di **Vercel** dengan **Neon** sebagai database. Push ke `master` memicu auto-deploy.

Ringkasan langkah:

1. Buat project Neon, ambil connection string pooled.
2. `npx prisma db push` lalu `npm run db:seed` (butuh `ADMIN_PASSWORD` bila ingin password tertentu).
3. Set env di Vercel, minimal `DATABASE_URL`, `JWT_SECRET`, `INTERNAL_API_KEY`.
4. `npx vercel link` lalu `npx vercel --prod`, atau hubungkan repo untuk auto-deploy.

Panduan lengkap, termasuk checklist env dan catatan keamanan, ada di [DEPLOY.md](./DEPLOY.md).

---

## Batasan yang diketahui

- Fitur WhatsApp (laporan harian, OTP, notifikasi pembayaran) butuh `FONNTE_TOKEN`. Tanpa token, pengiriman hanya dicatat sebagai gagal dan alur inti tetap jalan.
- `GET /api/rekening` bersifat global, tidak difilter per toko.
- Sebagian komponen masih berupa berkas kosong 0 byte dan tidak diimpor (misalnya `components/layout/Header.tsx`, `components/lock/*`). Aman untuk build, tetapi perlu dibersihkan.
- Pendaftaran toko ditutup secara default (`ALLOW_REGISTRATION`).

---

## Lisensi

Proyek portfolio. Hubungi pemilik repositori sebelum memakai ulang untuk keperluan komersial.
