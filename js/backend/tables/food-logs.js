/*
 * NutriTrack: tabel food_logs
 * Satu baris per makanan yang dicatat. SQL: supabase/002_food_logs.sql
 */
'use strict'

Sync.register({
  id: 'food_logs',
  keys: ['logs'],
  async pull(c) {
    return { logs: rowsToLogs(await Sync.fetchRows(c, 'food_logs', 'logged_at')) }
  },
  // Hanya entri yang ditambah/diubah/dihapus yang dikirim
  async push(c, key, prev, next) {
    const { upserts, deletes } = diffRows(logsToRows(prev), logsToRows(next))
    if (upserts.length) {
      Sync.check(await c.db.from('food_logs').upsert(upserts.map((r) => ({ ...r, user_id: c.userId })), { onConflict: 'user_id,id' }))
    }
    if (deletes.length) {
      Sync.check(await c.db.from('food_logs').delete().eq('user_id', c.userId).in('id', deletes))
    }
  },
  async pushAll(c, s) {
    await Sync.replaceRows(c, 'food_logs', logsToRows(s.logs))
  },
  async wipe(c) {
    Sync.check(await c.db.from('food_logs').delete().eq('user_id', c.userId))
  },
})
