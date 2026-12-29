/*
 * NutriTrack: konfigurasi Supabase
 * Isi dengan data dari dashboard Supabase: Project Settings → API (atau tombol Connect).
 * Biarkan kosong untuk mode offline: aplikasi tetap jalan, data hanya di perangkat ini.
 *
 * Yang boleh ditaruh di sini HANYA kunci "anon public" / "publishable".
 * Jangan pernah menaruh kunci "service_role" / "secret" di file mana pun yang di-push ke GitHub.
 */
'use strict'

const BACKEND_CONFIG = {
  url: 'https://imjqwdfessxfdwinlltq.supabase.co', // contoh: 'https://abcdefghijkl.supabase.co'
  anonKey: 'sb_publishable_Dj3uF1ZFUMq91zeFEcGpjw_JK5-0Qt0', // kunci anon / publishable
}
