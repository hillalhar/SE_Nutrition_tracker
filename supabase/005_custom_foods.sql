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
