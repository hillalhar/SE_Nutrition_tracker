-- NutriTrack: skema database lengkap (gabungan file 001–006)
-- Untuk project Supabase baru: SQL Editor → New query → tempel file ini → Run. Aman dijalankan ulang.

-- ===================== 001_profiles.sql =====================
-- NutriTrack tahap 11: tabel profil pengguna
-- Jalankan di Supabase: SQL Editor → New query → tempel isi file ini → Run.
-- Aman dijalankan ulang.

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text check (char_length(name) <= 40),
  sex text check (sex in ('male', 'female')),
  age int check (age between 15 and 80),
  weight numeric check (weight between 30 and 250),
  height numeric check (height between 120 and 230),
  activity text check (activity in ('sedentary', 'light', 'moderate', 'active', 'very-active')),
  goal text check (goal in ('bulking', 'cutting', 'diet', 'maintenance')),
  -- Tabel mana saja yang sudah pernah diisi dari akun ini (dipakai js/backend/sync.js)
  initialized_tables text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.profiles enable row level security;

drop policy if exists "profiles: lihat milik sendiri" on public.profiles;
create policy "profiles: lihat milik sendiri" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "profiles: tambah milik sendiri" on public.profiles;
create policy "profiles: tambah milik sendiri" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "profiles: ubah milik sendiri" on public.profiles;
create policy "profiles: ubah milik sendiri" on public.profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "profiles: hapus milik sendiri" on public.profiles;
create policy "profiles: hapus milik sendiri" on public.profiles
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.profiles from anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- ===================== 002_food_logs.sql =====================
-- NutriTrack tahap 12: tabel catatan makan
-- Jalankan setelah 001_profiles.sql. Aman dijalankan ulang.

create table if not exists public.food_logs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,                         -- id entri dari aplikasi
  log_date date not null,                   -- tanggal catatan (YYYY-MM-DD)
  food_id text not null,                    -- id bahan di js/data/foods.js
  grams numeric not null check (grams > 0 and grams <= 5000),
  meal text not null check (meal in ('Sarapan', 'Makan siang', 'Makan malam', 'Camilan')),
  logged_at timestamptz,                    -- kapan dicatat
  primary key (user_id, id)
);

create index if not exists food_logs_user_date on public.food_logs (user_id, log_date);

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.food_logs enable row level security;

drop policy if exists "food_logs: lihat milik sendiri" on public.food_logs;
create policy "food_logs: lihat milik sendiri" on public.food_logs
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "food_logs: tambah milik sendiri" on public.food_logs;
create policy "food_logs: tambah milik sendiri" on public.food_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "food_logs: ubah milik sendiri" on public.food_logs;
create policy "food_logs: ubah milik sendiri" on public.food_logs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "food_logs: hapus milik sendiri" on public.food_logs;
create policy "food_logs: hapus milik sendiri" on public.food_logs
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.food_logs from anon;
grant select, insert, update, delete on public.food_logs to authenticated;

-- ===================== 003_stock_prices_budget.sql =====================
-- NutriTrack tahap 13: stok bahan, harga, dan budget bulanan
-- Jalankan setelah 002_food_logs.sql. Aman dijalankan ulang.

-- Bahan yang statusnya diubah pengguna (biasanya yang ditandai kosong)
create table if not exists public.stock_status (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  food_id text not null,
  available boolean not null,
  primary key (user_id, food_id)
);

-- Harga bahan yang diubah pengguna, per 100 g
create table if not exists public.custom_prices (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  food_id text not null,
  price_per_100g int not null check (price_per_100g between 1 and 1000000),
  primary key (user_id, food_id)
);

-- Budget makan per bulan disimpan di baris profil
alter table public.profiles add column if not exists monthly_budget int check (monthly_budget >= 50000);

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.stock_status enable row level security;

drop policy if exists "stock_status: lihat milik sendiri" on public.stock_status;
create policy "stock_status: lihat milik sendiri" on public.stock_status
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "stock_status: tambah milik sendiri" on public.stock_status;
create policy "stock_status: tambah milik sendiri" on public.stock_status
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "stock_status: ubah milik sendiri" on public.stock_status;
create policy "stock_status: ubah milik sendiri" on public.stock_status
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "stock_status: hapus milik sendiri" on public.stock_status;
create policy "stock_status: hapus milik sendiri" on public.stock_status
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.stock_status from anon;
grant select, insert, update, delete on public.stock_status to authenticated;

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.custom_prices enable row level security;

drop policy if exists "custom_prices: lihat milik sendiri" on public.custom_prices;
create policy "custom_prices: lihat milik sendiri" on public.custom_prices
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "custom_prices: tambah milik sendiri" on public.custom_prices;
create policy "custom_prices: tambah milik sendiri" on public.custom_prices
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "custom_prices: ubah milik sendiri" on public.custom_prices;
create policy "custom_prices: ubah milik sendiri" on public.custom_prices
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "custom_prices: hapus milik sendiri" on public.custom_prices;
create policy "custom_prices: hapus milik sendiri" on public.custom_prices
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.custom_prices from anon;
grant select, insert, update, delete on public.custom_prices to authenticated;

-- ===================== 004_reminders.sql =====================
-- NutriTrack tahap 14: pengingat makan dan pengaturan notifikasi
-- Jalankan setelah 003_stock_prices_budget.sql. Aman dijalankan ulang.

create table if not exists public.reminders (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  label text not null check (char_length(label) between 1 and 40),
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),   -- format HH:MM
  enabled boolean not null default true,
  position int not null default 0,          -- urutan tampil
  primary key (user_id, id)
);

-- Pengaturan notifikasi (target tercapai, ringkasan harian) disimpan di baris profil
alter table public.profiles add column if not exists notify_settings jsonb;

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.reminders enable row level security;

drop policy if exists "reminders: lihat milik sendiri" on public.reminders;
create policy "reminders: lihat milik sendiri" on public.reminders
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "reminders: tambah milik sendiri" on public.reminders;
create policy "reminders: tambah milik sendiri" on public.reminders
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "reminders: ubah milik sendiri" on public.reminders;
create policy "reminders: ubah milik sendiri" on public.reminders
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "reminders: hapus milik sendiri" on public.reminders;
create policy "reminders: hapus milik sendiri" on public.reminders
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.reminders from anon;
grant select, insert, update, delete on public.reminders to authenticated;

-- ===================== 005_custom_foods.sql =====================
-- NutriTrack tahap 16: bahan tambahan buatan pengguna
-- Jalankan setelah 004_reminders.sql. Aman dijalankan ulang.
--
-- Semua akun memakai SATU tabel ini. Kolom user_id + Row Level Security membuat setiap akun
-- hanya melihat bahannya sendiri, jadi "Ubi hijau" milik akun A dan milik akun B adalah dua baris
-- terpisah, bukan duplikat.

create table if not exists public.custom_foods (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,                                  -- 'custom-...' dibuat aplikasi
  name text not null check (char_length(name) between 2 and 40),
  -- Nama yang dirapikan (huruf kecil, spasi tunggal) untuk mencegah nama kembar dalam satu akun
  name_key text generated always as (lower(regexp_replace(btrim(name), '\s+', ' ', 'g'))) stored,
  category text not null check (category in ('karbohidrat', 'protein-hewani', 'protein-nabati', 'sayur', 'buah', 'susu', 'lemak')),
  kcal numeric not null check (kcal between 0 and 900),
  protein numeric not null check (protein between 0 and 100),
  carbs numeric not null check (carbs between 0 and 100),
  fat numeric not null check (fat between 0 and 100),
  price_per_100g int not null check (price_per_100g between 1 and 1000000),
  portion_unit text not null check (char_length(portion_unit) between 1 and 20),
  portion_grams int not null check (portion_grams between 1 and 1000),
  created_at timestamptz not null default now(),
  primary key (user_id, id),                         -- satu primary key gabungan dari dua kolom
  unique (user_id, name_key),                        -- nama yang sama dalam satu akun ditolak
  check (protein + carbs + fat <= 100)
);

-- Row Level Security: setiap pengguna hanya bisa melihat dan mengubah datanya sendiri
alter table public.custom_foods enable row level security;

drop policy if exists "custom_foods: lihat milik sendiri" on public.custom_foods;
create policy "custom_foods: lihat milik sendiri" on public.custom_foods
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "custom_foods: tambah milik sendiri" on public.custom_foods;
create policy "custom_foods: tambah milik sendiri" on public.custom_foods
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "custom_foods: ubah milik sendiri" on public.custom_foods;
create policy "custom_foods: ubah milik sendiri" on public.custom_foods
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "custom_foods: hapus milik sendiri" on public.custom_foods;
create policy "custom_foods: hapus milik sendiri" on public.custom_foods
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Hanya pengguna yang sudah login (role authenticated) yang boleh mengakses; tamu (anon) tidak
revoke all on public.custom_foods from anon;
grant select, insert, update, delete on public.custom_foods to authenticated;

-- ===================== 006_food_reference.sql =====================
-- NutriTrack tahap 17: daftar bahan acuan (TKPI, dan mulai tahap 18 juga USDA)
-- Jalankan setelah 005_custom_foods.sql. Aman dijalankan ulang.
--
-- Berbeda dengan tabel lain, tabel ini milik bersama: semua orang boleh MEMBACA,
-- tapi tidak ada yang bisa menambah atau mengubah dari aplikasi. Isinya ditambah lewat
-- SQL Editor (impor TKPI) atau Edge Function usda-search (kunci service_role di server).

create table if not exists public.food_reference (
  id bigint generated always as identity primary key,
  source text not null check (source in ('TKPI', 'USDA', 'CONTOH')),
  source_id text not null,                           -- kode bahan di sumber aslinya
  name_id text not null check (char_length(name_id) between 1 and 120),
  name_en text,
  aliases text[] not null default '{}',              -- nama lain, misal {ubi kayu, ketela pohon}
  category text check (category in ('karbohidrat', 'protein-hewani', 'protein-nabati', 'sayur', 'buah', 'susu', 'lemak')),
  kcal numeric not null check (kcal between 0 and 900),
  protein numeric not null check (protein between 0 and 100),
  carbs numeric not null check (carbs between 0 and 100),
  fat numeric not null check (fat between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (source, source_id)                         -- satu bahan dari satu sumber hanya sekali
);

alter table public.food_reference enable row level security;

drop policy if exists "food_reference: semua boleh baca" on public.food_reference;
create policy "food_reference: semua boleh baca" on public.food_reference
  for select to anon, authenticated using (true);

-- Tidak ada policy insert/update/delete: aplikasi hanya bisa membaca
revoke insert, update, delete on public.food_reference from anon, authenticated;
grant select on public.food_reference to anon, authenticated;

-- Bahan tambahan pengguna yang diambil dari daftar acuan dicatat sumbernya (label "terverifikasi")
alter table public.custom_foods add column if not exists source text check (source in ('TKPI', 'USDA', 'CONTOH'));
alter table public.custom_foods add column if not exists source_id text;
