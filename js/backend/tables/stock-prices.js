/*
 * NutriTrack: tabel stock_status, custom_prices, dan kolom profiles.monthly_budget
 * Bahan yang ditandai kosong, harga yang diubah pengguna, dan budget bulanan.
 * SQL: supabase/003_stock_prices_budget.sql
 */
'use strict'

// Tabel berbentuk "satu baris per bahan": kirim yang berubah, hapus yang dikembalikan ke default
async function pushFoodRows(c, table, prevRows, nextRows) {
  const { upserts, deletes } = diffRows(prevRows, nextRows, 'food_id')
  if (upserts.length) {
    Sync.check(await c.db.from(table).upsert(upserts.map((r) => ({ ...r, user_id: c.userId })), { onConflict: 'user_id,food_id' }))
  }
  if (deletes.length) {
    Sync.check(await c.db.from(table).delete().eq('user_id', c.userId).in('food_id', deletes))
  }
}

Sync.register({
  id: 'stock_prices',
  keys: ['stock', 'prices', 'budget'],
  async pull(c, row) {
    return {
      stock: rowsToStock(await Sync.fetchRows(c, 'stock_status')),
      prices: rowsToPrices(await Sync.fetchRows(c, 'custom_prices')),
      budget: row.monthly_budget ?? state.budget,
    }
  },
  async push(c, key, prev, next) {
    if (key === 'stock') await pushFoodRows(c, 'stock_status', stockToRows(prev), stockToRows(next))
    if (key === 'prices') await pushFoodRows(c, 'custom_prices', pricesToRows(prev), pricesToRows(next))
    if (key === 'budget') await Sync.saveProfileFields(c, { monthly_budget: next })
  },
  async pushAll(c, s) {
    await Sync.replaceRows(c, 'stock_status', stockToRows(s.stock))
    await Sync.replaceRows(c, 'custom_prices', pricesToRows(s.prices))
    await Sync.saveProfileFields(c, { monthly_budget: s.budget })
  },
  async wipe(c) {
    Sync.check(await c.db.from('stock_status').delete().eq('user_id', c.userId))
    Sync.check(await c.db.from('custom_prices').delete().eq('user_id', c.userId))
  },
})
