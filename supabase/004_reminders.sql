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
