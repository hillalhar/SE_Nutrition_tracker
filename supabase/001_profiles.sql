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
