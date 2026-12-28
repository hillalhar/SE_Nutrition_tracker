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
