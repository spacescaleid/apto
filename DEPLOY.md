# Deploy Apto ke Vercel + Neon

Panduan singkat untuk menaruh Apto sebagai showcase portfolio.

## Status deploy saat ini

- **URL production:** https://apto-nine.vercel.app
- **Database:** Neon, region Singapore, pooling aktif
- **Project Vercel:** `apto` (akun `websitej33-3694`)
- Deploy ulang: `npx vercel --prod` dari folder project.

Akun demo:

| Peran | Login |
|---|---|
| Toko (owner) | `081234567890` / PIN `111111` |
| Toko (kasir) | `081234567890` / PIN `222222` |
| Admin panel | `admin` — password ada di `.admin-password.txt` (lokal, tidak di-commit) |

## 1. Siapkan database (Neon)

1. Buka https://neon.tech, daftar, buat project baru. Region pilih Singapore kalau tersedia.
2. Di dashboard, ambil dua connection string:
   - **Pooled** (ada `-pooler` di host) → dipakai sebagai `DATABASE_URL`
   - **Direct** (tanpa `-pooler`) → dipakai sebagai `DIRECT_URL` kalau nanti pakai migrasi
   - Pastikan parameter `?sslmode=require` ikut terbawa.
3. Free tier Neon: 0.5 GB storage, autosuspend setelah idle. Cukup untuk demo.

## 2. Isi database

Jalankan dari lokal, sekali saja:

```bash
export DATABASE_URL="postgresql://...pooler.../neondb?sslmode=require"
npx prisma db push
npm run db:seed
```

Setelah seed, akun demo:

| Peran | Login |
|---|---|
| Toko (owner) | `081234567890` / PIN `111111` |
| Toko (kasir) | `081234567890` / PIN `222222` |
| Admin panel | `admin` / lihat `.admin-password.txt` |

Password admin tidak lagi hardcode. `npm run db:seed` memakai `ADMIN_PASSWORD`
kalau diset, kalau tidak, membuat password acak dan mencetaknya sekali ke
terminal. Toko demo berlaku 10 tahun supaya showcase tidak kedaluwarsa.

## 3. Env yang wajib di Vercel

Set di Project → Settings → Environment Variables (Production dan Preview):

| Nama | Nilai |
|---|---|
| `DATABASE_URL` | connection string pooled dari Neon |
| `JWT_SECRET` | random minimal 32 char, **wajib** (tanpa ini app menolak request) |
| `INTERNAL_API_KEY` | random string (dipakai `/api/internal/lock-check`) |
| `NEXT_PUBLIC_APP_NAME` | `Apto` |
| `NEXT_PUBLIC_APP_VERSION` | `0.1.0` |
| `NEXT_PUBLIC_SUPPORT_WA` | nomor WA kamu, atau biarkan placeholder |
| `ALLOW_REGISTRATION` | `false` untuk showcase (default). `true` membuka pendaftaran toko. |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNT` | `true` untuk menampilkan kartu akun contoh di `/login`. |

Opsional:
- `FONNTE_TOKEN` — biarkan **kosong**. Tanpa token, `sendWhatsApp` hanya log warning dan return gagal, alur inti tetap jalan.
- `LICENSE_PUBLIC_KEY` — hanya kalau mau memakai fitur lisensi EC.

Generate secret cepat:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Deploy

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

Atau push ke `master` di GitHub `spacescaleid/apto` lalu hubungkan repo di dashboard Vercel.

Build di Vercel sudah otomatis menjalankan `prisma generate` lewat `postinstall` dan `build`.

## 5. Setelah deploy

1. Buka `/preview` — halaman ini publik dan bagus sebagai landing showcase.
2. Buka `/login` lalu coba akun demo di atas.
3. Buka `/admin/login` lalu masuk dengan password dari `.admin-password.txt`.
4. Cek `/register` menampilkan "Pendaftaran Ditutup".

## Catatan keamanan untuk showcase publik

- `ADMIN_PASSWORD` opsional: set di env sebelum seed kalau ingin password tertentu. Password default `admin12345` sudah dihapus.
- Pendaftaran toko ditutup lewat `ALLOW_REGISTRATION=false`. Halaman `/register` menampilkan pesan "Pendaftaran Ditutup" dan API `POST /api/auth/register` mengembalikan 403. Buka lagi dengan `ALLOW_REGISTRATION=true`.
- Jangan commit `.env`. File `.env*` sudah di-ignore.
- `prisma studio` hanya untuk lokal, jangan diekspos.

## Yang belum beres

- 15 komponen masih 0 byte dan tidak diimpor: `components/layout/Header.tsx`, `components/lock/*`, `components/kasir/ProdukGrid.tsx`, dan lain-lain. Aman untuk build, tapi sebaiknya dihapus supaya repo bersih.
- `app/api/wa/route.ts` dan `app/api/wa/test/route.ts` duplikat dengan `lib/wa/test/route.ts`. Belum dibersihkan.
- Fitur WhatsApp (laporan harian, OTP, notif pembayaran) tidak berfungsi tanpa `FONNTE_TOKEN`. Kalau mau dihidupkan lagi, ganti provider di `lib/wa/fonnte.ts`.
