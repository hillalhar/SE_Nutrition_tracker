/*
 * NutriTrack: tabel reminders dan kolom profiles.notify_settings
 * Jadwal pengingat makan dan pengaturan notifikasi. SQL: supabase/004_reminders.sql
 */
'use strict'

Sync.register({
  id: 'reminders',
  keys: ['reminders', 'notify'],
  async pull(c, row) {
    return {
      reminders: rowsToReminders(await Sync.fetchRows(c, 'reminders', 'position')),
      notify: { ...DEFAULT_NOTIFY, ...(row.notify_settings || {}) },
    }
  },
  async push(c, key, prev, next) {
    if (key === 'notify') return Sync.saveProfileFields(c, { notify_settings: next })
    // Urutan ikut berubah saat pengingat dihapus, jadi daftar pengingat dikirim ulang seluruhnya (isinya kecil)
    await Sync.replaceRows(c, 'reminders', remindersToRows(next))
  },
  async pushAll(c, s) {
    await Sync.replaceRows(c, 'reminders', remindersToRows(s.reminders))
    await Sync.saveProfileFields(c, { notify_settings: s.notify })
  },
  async wipe(c) {
    Sync.check(await c.db.from('reminders').delete().eq('user_id', c.userId))
  },
})
