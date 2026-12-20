[1mdiff --cc README.md[m
[1mindex c914cab,fa3d32f..0000000[m
[1m--- a/README.md[m
[1m+++ b/README.md[m
[36m@@@ -23,28 -15,22 +15,19 @@@[m [mProject mata kuliah Software Engineerin[m
  | 05 | Bahan pengganti | Anggota 5 | ✅ Selesai |[m
  | 06 | Rencana budget | Anggota 1 | ✅ Selesai |[m
  | 07 | Ringkasan mingguan | Anggota 2 | ✅ Selesai |[m
[31m- | 08 | Pengingat & notifikasi | Anggota 3 | 🆕 Tahap ini |[m
[31m- >>>>>>> 19d01a3 (penambahan notif)[m
[31m- | 09 | Koneksi Supabase | Anggota 4 | ⏳ Belum |[m
[31m- | 10 | Login & daftar akun | Anggota 5 | ⏳ Belum |[m
[31m- | 11 | Profil ke database | Anggota 1 | ⏳ Belum |[m
[31m- | 12 | Catatan makan ke database | Anggota 2 | ⏳ Belum |[m
[31m- | 13 | Stok, harga & budget ke database | Anggota 3 | ⏳ Belum |[m
[32m+ | 08 | Pengingat & notifikasi | Anggota 3 | ✅ Selesai |[m
[32m+ | 09 | Koneksi Supabase | Anggota 4 | ✅ Selesai |[m
[32m+ | 10 | Login & daftar akun | Anggota 5 | ✅ Selesai |[m
[32m+ | 11 | Profil ke database | Anggota 1 | ✅ Selesai |[m
[32m+ | 12 | Catatan makan ke database | Anggota 2 | ✅ Selesai |[m
[32m+ | 13 | Stok, harga & budget ke database | Anggota 3 | 🆕 Tahap ini |[m
  | 14 | Pengingat ke database | Anggota 4 | ⏳ Belum |[m
[31m -| 15 | Rilis pertama | Anggota 5 | ⏳ Belum |[m
[31m -| 16 | Tambah bahan sendiri | Anggota 1 | ⏳ Belum |[m
[31m -| 17 | Daftar acuan TKPI & saran typo | Anggota 2 | ⏳ Belum |[m
[31m -| 18 | Cadangan USDA & kamus alias | Anggota 3 | ⏳ Belum |[m
[32m +| 15 | Versi final | Anggota 5 | ⏳ Belum |[m
  [m
[31m- <<<<<<< HEAD[m
[31m- ## Yang baru di tahap 03[m
[31m- [m
[31m- - Menu Hari ini sekarang menampilkan visual piring progres kalori dan makro dari makanan yang dicatat.[m
[31m- - Status kurang/pas/lebih per makro, saran makanan berikutnya, dan daftar makanan hari ini.[m
[31m- =======[m
[31m- ## Yang baru di tahap 08[m
[32m+ ## Yang baru di tahap 13[m
  [m
[31m- - Menu Pengingat: jadwal jam makan dan izin notifikasi browser.[m
[31m- - Notifikasi target tercapai, kalori berlebih, dan ringkasan harian (aturannya di `js/logic/notify.js`).[m
[31m- - Semua menu sudah selesai. Fase 1 (aplikasi inti) tuntas.[m
[31m- >>>>>>> 19d01a3 (penambahan notif)[m
[32m+ - Tabel `stock_status` dan `custom_prices`, serta kolom `profiles.monthly_budget`.[m
[32m+ - Bahan kosong, harga yang diubah, dan budget bulanan ikut tersimpan di akun.[m
  [m
  ## Cara menjalankan[m
  [m
[36m@@@ -79,13 -94,10 +91,13 @@@[m [mnutritrack[m
  │   ├── data/[m
  │   │   └── foods.js[m
  │   ├── features/[m
[31m- │   │   ├── dashboard.js[m
[31m- │   │   ├── foodlog.js[m
[32m +<<<<<<< HEAD[m
[31m- │   │   └── profile.js[m
[31m- │   ├── logic/[m
[31m- │   │   └── nutrition.js[m
[32m +=======[m
[32m+ │   │   ├── account.js[m
[32m+ │   │   ├── budget.js[m
[32m++>>>>>>> 37441c2 (stok harga budget)[m
[32m+ │   │   ├── dashboard.js[m
[32m+ │   │   ├── foodlog.js[m
  │   │   ├── profile.js[m
  │   │   ├── reminders.js[m
  │   │   ├── stock.js[m
