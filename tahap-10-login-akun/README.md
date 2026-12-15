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
| 10 | Login & daftar akun | Anggota 5 | 🆕 Tahap ini |
| 11 | Profil ke database | Anggota 1 | ⏳ Belum |
| 12 | Catatan makan ke database | Anggota 2 | ⏳ Belum |
| 13 | Stok, harga & budget ke database | Anggota 3 | ⏳ Belum |
| 14 | Pengingat ke database | Anggota 4 | ⏳ Belum |
| 15 | Rilis pertama | Anggota 5 | ⏳ Belum |
| 16 | Tambah bahan sendiri | Anggota 1 | ⏳ Belum |
| 17 | Daftar acuan TKPI & saran typo | Anggota 2 | ⏳ Belum |
| 18 | Cadangan USDA & kamus alias | Anggota 3 | ⏳ Belum |

## Yang baru di tahap 10

- Layar Masuk / Daftar memakai Supabase Auth (email + kata sandi).
- Tombol Keluar di header. Saat keluar, data di perangkat dihapus.
- Pilihan "Pakai tanpa akun" untuk yang tidak mau mendaftar.

## Cara menjalankan

Tidak perlu install apa pun. **Double-click `index.html`**, aplikasi langsung terbuka di browser.
Untuk menjalankan unit test, buka `test.html` di browser. Hasilnya harus **"Semua 23 test lulus"**.
Selama `js/backend/config.js` masih kosong, aplikasi berjalan dalam **mode offline** (data hanya di browser). Cara menghubungkan ke Supabase ada di bagian berikutnya.

## Database (Supabase)

1. Daftar di [supabase.com](https://supabase.com), lalu **New project** (region Singapore). Satu project untuk satu tim sudah cukup.
2. Buka **Authentication → Sign In / Providers → Email**. Pastikan Email aktif. Untuk demo di kelas, matikan **Confirm email** supaya akun bisa langsung dipakai tanpa membuka email konfirmasi.
3. Buka **Project Settings → API** (atau tombol **Connect**). Salin **Project URL** dan kunci **anon / publishable** ke `js/backend/config.js`.
4. Buka `index.html`. Layar **Masuk / Daftar** harus muncul (artinya sudah terhubung ke server).

> **Keamanan:** kunci **anon / publishable** memang dibuat untuk dipakai di frontend dan aman di-commit, karena data dilindungi Row Level Security. Kunci **service_role / secret** **jangan pernah** dimasukkan ke kode atau di-push ke GitHub.

## Arsitektur

Aplikasi memakai **layered architecture** di dalam browser. Setiap lapisan hanya memanggil lapisan di bawahnya:

1. **Tampilan**: `css/`, fungsi `view...()` di `js/features/`, dan `render()` di `js/core/app.js`.
2. **Event handler**: `App.on(...)` di setiap file `js/features/`, diteruskan oleh `dispatch()` di `js/core/app.js`.
3. **Logika**: `js/logic/`. Murni perhitungan, tidak menyentuh HTML maupun penyimpanan, jadi bisa diuji di `test.html`.
4. **Data**: `js/data/foods.js` dan `js/core/state.js` (satu-satunya yang membaca/menulis localStorage), ditambah `js/backend/` untuk Supabase.

Mulai tahap 09, lapisan data juga berkomunikasi dengan server Supabase (**client-server**). Fitur tidak pernah memanggil Supabase langsung.

## Struktur file

```
nutritrack/
├── css/
│   └── style.css
├── js/
│   ├── backend/
│   │   ├── client.js
│   │   └── config.js
│   ├── core/
│   │   ├── app.js
│   │   ├── helpers.js
│   │   ├── registry.js
│   │   └── state.js
│   ├── data/
│   │   └── foods.js
│   ├── features/
│   │   ├── account.js
│   │   ├── budget.js
│   │   ├── dashboard.js
│   │   ├── foodlog.js
│   │   ├── profile.js
│   │   ├── reminders.js
│   │   ├── stock.js
│   │   └── summary.js
│   ├── logic/
│   │   ├── notify.js
│   │   ├── nutrition.js
│   │   ├── planner.js
│   │   ├── substitution.js
│   │   └── summary.js
│   └── utils/
│       └── format.js
├── README.md
├── index.html
└── test.html
```

## Disclaimer

Perhitungan gizi bersifat perkiraan dan bukan pengganti saran ahli gizi atau dokter.
