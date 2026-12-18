/*
 * NutriTrack: pemetaan data aplikasi <-> baris tabel database
 * Fungsi murni (tanpa jaringan), jadi bisa diuji di test.html.
 * Nama kolom memakai snake_case sesuai file SQL di folder supabase/.
 */
'use strict'

// ---------- Profil (tabel profiles) ----------
const PROFILE_FIELDS = ['name', 'sex', 'age', 'weight', 'height', 'activity', 'goal']

function profileToRow(profile) {
  return Object.fromEntries(PROFILE_FIELDS.map((k) => [k, profile[k] ?? null]))
}

// Baris yang belum berisi profil (baru dibuat saat pertama login) dianggap belum ada profil
function rowToProfile(row) {
  if (!row || !row.goal) return null
  return {
    name: row.name || '',
    sex: row.sex,
    age: Number(row.age),
    weight: Number(row.weight),
    height: Number(row.height),
    activity: row.activity,
    goal: row.goal,
  }
}
