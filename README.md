# NutriTrack

Aplikasi web untuk mencatat asupan gizi, menentukan kebutuhan nutrisi sesuai tujuan (bulking, cutting, diet, atau kebutuhan harian), mengecek stok bahan pangan beserta alternatifnya, dan menyusun rencana makan sesuai budget bulanan.

Project mata kuliah Software Engineering, Kelompok 5. Mendukung SDG 3: Good Health and Well-Being.

## Status pengembangan

| Tahap | Fitur | Dikerjakan | Status |
|---|---|---|---|
| 01 | Profil & target gizi | Anggota 1 | ✅ Selesai |
| 02 | Catat makan | Anggota 2 | ✅ Selesai |
| 03 | Progres Hari ini | Anggota 3 | ✅ Selesai |
| 04 | Stok & harga | Anggota 4 | ✅ Selesai |
| 05 | Bahan pengganti | Anggota 5 | ✅ Selesai |
| 06 | Rencana budget | Anggota 1 | ✅ Selesai |
| 07 | Ringkasan mingguan | Anggota 2 | ✅ Selesai |
| 08 | Pengingat & notifikasi | Anggota 3 | ✅ Selesai |
| 09 | Koneksi Supabase | Anggota 4 | ✅ Selesai |
| 10 | Login & daftar akun | Anggota 5 | ✅ Selesai |
| 11 | Profil ke database | Anggota 1 | ✅ Selesai |
| 12 | Catatan makan ke database | Anggota 2 | ✅ Selesai |
| 13 | Stok, harga & budget ke database | Anggota 3 | ✅ Selesai |
| 14 | Pengingat ke database | Anggota 4 | ✅ Selesai |
| 15 | Rilis pertama | Anggota 5 | ✅ Selesai |
| 16 | Tambah bahan sendiri | Anggota 1 | ✅ Selesai |
| 17 | Daftar acuan TKPI & saran typo | Anggota 2 | ✅ Selesai |
| 18 | Cadangan USDA & kamus alias | Anggota 3 | 🆕 Tahap ini |

## Yang baru di tahap 17

- Tabel `food_reference` (dibaca semua orang) untuk data TKPI, diimpor dengan alat `tools/csv-ke-sql.html`.
- Saat mengetik nama bahan, muncul saran dari daftar acuan yang tahan typo (kemiripan trigram, `js/logic/fuzzy.js`). Memilih saran mengisi nilai gizi otomatis.
- Label sumber: "Terverifikasi · TKPI", "Data contoh", atau "Diisi sendiri". Peringatan kalau nama mirip bahan yang sudah ada.
- Sebelum data TKPI resmi diimpor, dipakai 25 data contoh (`supabase/007_food_reference_contoh.sql`).

## Yang baru di tahap 18

- Edge Function `usda-search` mencari bahan di USDA FoodData Central. API key USDA disimpan di server Supabase, tidak pernah dikirim ke browser.
- Kamus alias Indonesia → Inggris yang dicek manual (`kamus.js`), misalnya "tahu" → tofu, bukan "know".
- Hasil USDA disimpan ke `food_reference` sebagai cache, dengan nama yang diketik pengguna sebagai alias.
- Unit test Edge Function: `deno test` di folder `supabase/functions/usda-search`.

## Cara menjalankan

Tidak perlu install apa pun. **Double-click `index.html`**, aplikasi langsung terbuka di browser.
Untuk menjalankan unit test, buka `test.html` di browser. Hasilnya harus **"Semua 39 test lulus"**.
Selama `js/backend/config.js` masih kosong, aplikasi berjalan dalam **mode offline** (data hanya di browser). Cara menghubungkan ke Supabase ada di bagian berikutnya.

## Database (Supabase)

1. Daftar di [supabase.com](https://supabase.com), lalu **New project** (region Singapore). Satu project untuk satu tim sudah cukup.
2. Buka **Authentication → Sign In / Providers → Email**. Pastikan Email aktif. Untuk demo di kelas, matikan **Confirm email** supaya akun bisa langsung dipakai tanpa membuka email konfirmasi.
3. Buka **SQL Editor → New query**, tempel isi `supabase/schema-lengkap.sql`, lalu **Run**. Project lama yang sudah menjalankan file sebelumnya cukup menjalankan file yang belum (sampai `006`).
4. Isi daftar acuan: jalankan `supabase/007_food_reference_contoh.sql` (data contoh), atau impor data TKPI resmi dengan `tools/csv-ke-sql.html` (buka di browser, tempel CSV, salin SQL ke SQL Editor).
5. Buka **Project Settings → API** (atau tombol **Connect**). Salin **Project URL** dan kunci **anon / publishable** ke `js/backend/config.js`.
6. Buka `index.html`. Layar **Masuk / Daftar** harus muncul (artinya sudah terhubung ke server).
7. Edge Function USDA (opsional): daftar API key gratis di https://fdc.nal.usda.gov/api-key-signup, install [Supabase CLI](https://supabase.com/docs/guides/cli), lalu dari folder repo: `supabase login`, `supabase link --project-ref <ref-project>`, `supabase secrets set USDA_API_KEY=<kunci>`, `supabase functions deploy usda-search`. Tanpa langkah ini aplikasi tetap jalan, hanya tombol cari USDA yang gagal.

**Tabel di database:**

| Tabel | Isi |
|---|---|
| `profiles` | profil, budget bulanan, pengaturan notifikasi |
| `food_logs` | catatan makan |
| `stock_status` | bahan yang ditandai kosong |
| `custom_prices` | harga yang diubah pengguna |
| `reminders` | jadwal pengingat |
| `custom_foods` | bahan tambahan buatan pengguna (primary key gabungan user_id + id) |
| `food_reference` | daftar bahan acuan TKPI dan cache USDA. **Dibaca semua orang**, tidak bisa diubah dari aplikasi |

Semua tabel memakai **Row Level Security**: setiap akun hanya bisa membaca, menambah, mengubah, dan menghapus baris miliknya sendiri. Tamu tanpa login tidak bisa membaca apa pun. Pengecualiannya `food_reference`: semua orang boleh membaca, tidak ada yang bisa mengubah dari aplikasi.

> **Keamanan:** kunci **anon / publishable** memang dibuat untuk dipakai di frontend dan aman di-commit, karena data dilindungi Row Level Security. Kunci **service_role / secret** **jangan pernah** dimasukkan ke kode atau di-push ke GitHub.

## Arsitektur

Aplikasi memakai **layered architecture** di dalam browser. Setiap lapisan hanya memanggil lapisan di bawahnya:

1. **Tampilan**: `css/`, fungsi `view...()` di `js/features/`, dan `render()` di `js/core/app.js`.
2. **Event handler**: `App.on(...)` di setiap file `js/features/`, diteruskan oleh `dispatch()` di `js/core/app.js`.
3. **Logika**: `js/logic/`. Murni perhitungan, tidak menyentuh HTML maupun penyimpanan, jadi bisa diuji di `test.html`.
4. **Data**: `js/data/foods.js` dan `js/core/state.js` (satu-satunya yang membaca/menulis localStorage), ditambah `js/backend/` untuk Supabase.

Mulai tahap 09, lapisan data juga berkomunikasi dengan server Supabase (**client-server**). Fitur tidak pernah memanggil Supabase langsung: `js/backend/sync.js` mendengarkan setiap perubahan data dan mengirimkannya ke tabel yang sesuai.

## Struktur file

```
nutritrack/
├── css/
│   └── style.css
├── js/
│   ├── backend/
│   │   ├── tables/
│   │   │   ├── custom-foods.js
│   │   │   ├── food-logs.js
│   │   │   ├── profiles.js
│   │   │   ├── reminders.js
│   │   │   └── stock-prices.js
│   │   ├── client.js
│   │   ├── config.js
│   │   ├── mapping.js
│   │   ├── reference.js
│   │   └── sync.js
│   ├── core/
│   │   ├── app.js
│   │   ├── helpers.js
│   │   ├── registry.js
│   │   └── state.js
│   ├── data/
│   │   ├── foods.js
│   │   └── reference-contoh.js
│   ├── features/
│   │   ├── account.js
│   │   ├── budget.js
│   │   ├── custom-foods.js
│   │   ├── dashboard.js
│   │   ├── foodlog.js
│   │   ├── profile.js
│   │   ├── reminders.js
│   │   ├── stock.js
│   │   └── summary.js
│   ├── logic/
│   │   ├── custom-food.js
│   │   ├── fuzzy.js
│   │   ├── notify.js
│   │   ├── nutrition.js
│   │   ├── planner.js
│   │   ├── substitution.js
│   │   └── summary.js
│   └── utils/
│       └── format.js
├── supabase/
│   ├── functions/
│   │   └── usda-search/
│   │       ├── index.ts
│   │       ├── index_test.ts
│   │       ├── kamus.js
│   │       ├── usda.js
│   │       └── usda.test.js
│   ├── 001_profiles.sql
│   ├── 002_food_logs.sql
│   ├── 003_stock_prices_budget.sql
│   ├── 004_reminders.sql
│   ├── 005_custom_foods.sql
│   ├── 006_food_reference.sql
│   ├── 007_food_reference_contoh.sql
│   └── schema-lengkap.sql
├── tools/
│   └── csv-ke-sql.html
├── README.md
├── index.html
└── test.html
```

## Disclaimer

Perhitungan gizi bersifat perkiraan dan bukan pengganti saran ahli gizi atau dokter.
