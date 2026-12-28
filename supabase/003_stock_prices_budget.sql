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
