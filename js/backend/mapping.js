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

// ---------- Perbandingan perubahan ----------
// Membandingkan dua daftar baris berdasarkan kunci; hasilnya baris yang perlu disimpan dan kunci yang perlu dihapus.
// Dengan begini yang dikirim ke server hanya data yang berubah, bukan semuanya.
function diffRows(prevRows, nextRows, key = 'id') {
  const prev = new Map(prevRows.map((r) => [r[key], JSON.stringify(r)]))
  const next = new Set(nextRows.map((r) => r[key]))
  return {
    upserts: nextRows.filter((r) => prev.get(r[key]) !== JSON.stringify(r)),
    deletes: [...prev.keys()].filter((k) => !next.has(k)),
  }
}

// ---------- Catatan makan (tabel food_logs) ----------
// Aplikasi: { 'YYYY-MM-DD': [{ id, foodId, grams, meal, time }] }  ->  satu baris per entri
function logsToRows(logs) {
  return Object.entries(logs || {}).flatMap(([date, entries]) =>
    entries.map((e) => ({ id: e.id, log_date: date, food_id: e.foodId, grams: Number(e.grams), meal: e.meal, logged_at: e.time || null })),
  )
}

function rowsToLogs(rows) {
  const logs = {}
  for (const r of rows || []) {
    ;(logs[r.log_date] = logs[r.log_date] || []).push({ id: r.id, foodId: r.food_id, grams: Number(r.grams), meal: r.meal, time: r.logged_at || '' })
  }
  return logs
}

// ---------- Stok & harga (tabel stock_status, custom_prices) ----------
// Aplikasi: { foodId: false } untuk bahan kosong, { foodId: harga } untuk harga yang diubah
function stockToRows(stock) {
  return Object.entries(stock || {}).map(([foodId, available]) => ({ food_id: foodId, available: available !== false }))
}

function rowsToStock(rows) {
  return Object.fromEntries((rows || []).map((r) => [r.food_id, r.available]))
}

function pricesToRows(prices) {
  return Object.entries(prices || {}).map(([foodId, price]) => ({ food_id: foodId, price_per_100g: Math.round(price) }))
}

function rowsToPrices(rows) {
  return Object.fromEntries((rows || []).map((r) => [r.food_id, Number(r.price_per_100g)]))
}

// ---------- Pengingat (tabel reminders) ----------
// Urutan pengingat disimpan di kolom position supaya tampil sama di semua perangkat
function remindersToRows(reminders) {
  return (reminders || []).map((r, i) => ({ id: r.id, label: r.label, time: r.time, enabled: !!r.enabled, position: i }))
}

function rowsToReminders(rows) {
  return [...(rows || [])]
    .sort((a, b) => a.position - b.position)
    .map((r) => ({ id: r.id, label: r.label, time: r.time, enabled: r.enabled }))
}

// ---------- Bahan tambahan (tabel custom_foods) ----------
function customFoodsToRows(foods) {
  return (foods || []).map((f) => ({
    id: f.id,
    name: f.name,
    category: f.category,
    kcal: f.kcal,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
    price_per_100g: f.price,
    portion_unit: f.portion.unit,
    portion_grams: f.portion.grams,
    source: f.source || null,
    source_id: f.sourceId || null,
  }))
}

function rowsToCustomFoods(rows) {
  return (rows || []).map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    kcal: Number(r.kcal),
    protein: Number(r.protein),
    carbs: Number(r.carbs),
    fat: Number(r.fat),
    price: Number(r.price_per_100g),
    unit: 'g',
    group: r.id,
    portion: { grams: Number(r.portion_grams), unit: r.portion_unit },
    custom: true,
    source: r.source || null,
    sourceId: r.source_id || null,
  }))
}
