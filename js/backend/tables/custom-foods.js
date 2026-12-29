/*
 * NutriTrack: tabel custom_foods
 * Bahan yang ditambahkan sendiri oleh pengguna. Satu tabel untuk semua akun, tapi Row Level Security
 * membuat setiap akun hanya melihat bahannya sendiri. SQL: supabase/005_custom_foods.sql
 */
'use strict'

Sync.register({
  id: 'custom_foods',
  keys: ['customFoods'],
  async pull(c) {
    return { customFoods: rowsToCustomFoods(await Sync.fetchRows(c, 'custom_foods', 'created_at')) }
  },
  async push(c, key, prev, next) {
    const { upserts, deletes } = diffRows(customFoodsToRows(prev), customFoodsToRows(next))
    if (upserts.length) {
      Sync.check(await c.db.from('custom_foods').upsert(upserts.map((r) => ({ ...r, user_id: c.userId })), { onConflict: 'user_id,id' }))
    }
    if (deletes.length) {
      Sync.check(await c.db.from('custom_foods').delete().eq('user_id', c.userId).in('id', deletes))
    }
  },
  async pushAll(c, s) {
    await Sync.replaceRows(c, 'custom_foods', customFoodsToRows(s.customFoods))
  },
  async wipe(c) {
    Sync.check(await c.db.from('custom_foods').delete().eq('user_id', c.userId))
  },
})
