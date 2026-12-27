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
