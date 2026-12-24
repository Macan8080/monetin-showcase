# Monetin Showcase

Direktori karya member dengan tampilan monitor, wallpaper interaktif, dock navigasi, pencarian dan kategori, halaman karya/kreator, serta panel pengelola.

## Menjalankan lokal

Node.js 22 atau lebih baru dan pnpm diperlukan.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Untuk panel admin dan formulir, konfigurasi environment privat terlebih dahulu. Tanpa konfigurasi storage, katalog contoh tetap dapat dibaca; operasi tulis ditolak.

## Konfigurasi server

- `ADMIN_USERNAME`: nama login pengelola.
- `ADMIN_PASSWORD_HASH`: format `scrypt$<salt-hex-32>$<hash-hex-128>`, menggunakan Node `scryptSync(password, salt, 64)` dan salt acak16 byte. Jangan menyimpan kata sandi asli.
- `ADMIN_SESSION_SECRET`: string acak minimal32 karakter, dianjurkan48 byte acak dalam hex. Menggantinya membatalkan semua sesi.
- `BLOB_STORE_ID`: store Vercel Blob **Private**, terhubung ke project. SDK menggunakan identitas OIDC deployment; tidak perlu token read-write permanen.
- `BLOB_READ_WRITE_TOKEN`: alternatif untuk server yang tidak memakai OIDC. Jangan pernah memakai awalan `NEXT_PUBLIC_` untuk secret.
- `MONETIN_LOCAL_STORE`: direktori JSON untuk pengujian lokal. Diabaikan sepenuhnya saat `VERCEL` aktif. Jangan menunjuk ke direktori yang disajikan publik.

Vercel menerima nilai hash literal. File `.env.local` Next.js harus meng-escape setiap karakter dolar sebagai `\$` agar ekspansi variabel tidak merusak hash. Semua `.env*` kecuali contoh diabaikan Git.

## Mengelola konten

Buka `/admin`, masuk, lalu pilih Karya, Kreator, Kategori, Video demo, Pengajuan, atau Pengaturan. Editor menyimpan **draft dalam tab browser yang aktif**. Klik **Terbitkan perubahan** untuk menyimpan katalog permanen dan memperbarui website. Draft yang belum diterbitkan hilang jika tab dimuat ulang. Tidak ada penyimpanan kredensial di localStorage.

Karya baru dimulai sebagai arsip. Lengkapi data, periksa pratinjau, hapus centang Arsipkan karya, simpan draft, lalu terbitkan. Arsip kreator juga menyembunyikan karyanya. Slug kategori `semua` dicadangkan. Slug yang sudah ada tidak diubah agar tautan tetap stabil.

Unggah PNG/JPEG/WebP atau WebM/MP4 maksimal3 MB. Media lebih besar dapat memakai tautan HTTPS. Unggahan privat hanya disajikan kepada admin atau saat dirujuk konten yang sudah terbit. Unggahan yang tidak dipakai tetap privat dan dapat dikelola melalui dashboard Blob.

Pengajuan publik disimpan privat dengan nomor penerimaan. Admin memeriksa pengajuan, membuat dan menerbitkan karya terkait, kemudian menyetujui dan menautkan karya tersebut. Email pengirim tidak pernah dimasukkan ke katalog publik. Pengajuan dapat ditolak, ditinjau lagi, atau dihapus permanen setelah konfirmasi.

Gunakan **Unduh cadangan katalog** pada Pengaturan untuk ekspor JSON. Cadangan ini tidak menyertakan kontak pengirim atau kredensial. Konflik penyimpanan dari dua tab mengembalikan409 dan meminta admin memuat ulang; perubahan tidak diam-diam ditimpa.

## Data dan deployment

`data/catalog.json` berisi seed14 karya,6 kreator,5 kategori. Setelah pengelolaan aktif, satu dokumen JSON privat `monetin/showcase.json` di Blob menjadi sumber katalog dan antrean pengajuan. Mengubah seed GitHub tidak menimpa data runtime. Konfigurasi pembatasan permintaan disimpan terpisah di `monetin/limits/`, dengan kedaluwarsa otomatis satu hari.

Kode tersambung ke repositori privat GitHub `Macan8080/monetin-showcase`; perubahan branch `main` memicu deployment Vercel. Perubahan konten dari panel tersimpan langsung ke Blob dan tersedia pada navigasi/muat ulang berikutnya tanpa build baru. Jangan mengunggah `.env`, `.next`, `node_modules`, rekaman pengujian, atau credential.

## Pemeriksaan

```powershell
pnpm test
pnpm typecheck
pnpm build
pnpm exec playwright test
```

Pengujian admin memakai `E2E_ADMIN_PASSWORD` dari environment. Tidak ada password dalam source test. Alur pengujian membuat karya/pengajuan sementara, menguji publikasi dan konflik, lalu menghapus hanya data pengujian tersebut. Jangan merekam trace atau screenshot saat menguji kredensial asli jika artefaknya akan dibagikan.

## Aset

Thumbnail dan avatar SVG asli dibuat untuk contoh proyek. Video WebM merekam materi contoh tersebut tanpa audio. Wallpaper asli dibuat dengan Imagegen untuk konsep yang disetujui pengguna, lalu dikompresi ke WebP123 KB. Font DM Sans dan Fraunces dibundel lokal melalui paket Fontsource dengan lisensi font yang disertakan paket. Ikon memakai Lucide. Tidak ada logo atau identitas Circle yang disalin.
