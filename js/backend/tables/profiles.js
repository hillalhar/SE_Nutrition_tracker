/*
 * NutriTrack: tabel profiles
 * Profil gizi pengguna (satu baris per akun). SQL: supabase/001_profiles.sql
 */
'use strict'

Sync.register({
  id: 'profiles',
  keys: ['profile'],
  // Baris profiles sudah diambil oleh Sync, jadi tidak perlu query lagi
  async pull(c, row) {
    return { profile: rowToProfile(row) }
  },
  async push(c, key, prev, profile) {
    await Sync.saveProfileFields(c, profileToRow(profile))
  },
  async pushAll(c, s) {
    if (s.profile) await Sync.saveProfileFields(c, profileToRow(s.profile))
  },
  async wipe(c) {
    Sync.check(await c.db.from('profiles').delete().eq('user_id', c.userId))
  },
})
