# Monetin Showcase

Direktori publik karya kreator Monetin, dibangun berdasarkan empat draft visual yang disetujui. Next.js App Router, TypeScript, CSS responsif, dan font lokal Fraunces / DM Sans.

## Menjalankan

Gunakan Node.js 22+ dan pnpm 11+.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Memeriksa

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright memeriksa Chromium desktop 1440px dan emulasi ponsel 390px. Untuk situs yang sudah berjalan, gunakan `BASE_URL=https://alamat-situs`.

## Mengelola konten

Semua karya, kreator, kategori, dan konfigurasi tautan ada di **data/catalog.json**. Tidak perlu mengubah komponen untuk menambah karya.

- `works`: slug unik, nama, kategori, kreator, harga, deskripsi, masalah, target pengguna, isi produk, galeri, dan `actionUrl`.
- `creators`: bio, keahlian, avatar, `contactUrl`, dan `portfolioUrl`.
- `site.submissionUrl`: tautan formulir pengajuan asli, bila tersedia.
- `site.sampleData`: penanda katalog contoh. Ubah hanya setelah semua data memang asli.

Versi awal berisi **14 karya, 6 kreator, 5 kategori**. Identitas dan karya adalah contoh. Tautan kontak dan pembelian sengaja `null` sampai pemilik memasukkan tautan asli; tombol menampilkan penjelasan, bukan transaksi fiktif. Formulir pengajuan lokal hanya mengunduh draft dan tidak mengirim data.

Tambahkan berkas thumbnail/galeri di `public/art`, avatar di `public/avatars`, dan video tanpa audio di `public/demos`; rujuk path-nya dari JSON. Menambah data memerlukan build/deploy baru, yang dijalankan otomatis oleh Vercel saat perubahan didorong ke `main`.

## Aset dan lisensi

Ilustrasi SVG produk dan avatar dibuat khusus untuk proyek ini; sumbernya `scripts/generate-assets.mjs`. Video WebM adalah pratinjau visual tanpa audio dari aset contoh, direkam dengan `scripts/record-demos.mjs`. Tidak ada logo atau rekaman musik pihak ketiga. Font lokal didistribusikan melalui paket @fontsource-variable dengan lisensi SIL Open Font License; ikon Lucide berlisensi ISC.

## Halaman

Beranda `/`, kategori `/kategori/[slug]`, semua karya `/kategori/semua`, detail `/karya/[slug]`, kreator `/kreator`, profil `/kreator/[slug]`, pengajuan `/pajang`, serta tentang/kebijakan/ketentuan. Slug tak dikenal menampilkan 404.

## Deploy

Impor repositori ini ke Vercel sebagai Next.js. Root directory repositori, install `pnpm install --frozen-lockfile`, build `pnpm build`, output otomatis. Tidak ada variabel lingkungan atau database yang diperlukan. Jangan mengunggah `node_modules`, `.next`, berkas `.env`, atau kredensial.
