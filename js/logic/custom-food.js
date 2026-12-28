/*
 * NutriTrack: aturan bahan tambahan buatan pengguna
 * Merapikan nama, mencegah nama kembar, dan mengecek nilai gizi supaya masuk akal.
 * Lapisan logika: tidak menyentuh tampilan maupun penyimpanan, jadi bisa diuji di test.html.
 */
'use strict'

// Batas wajar per 100 g (sama dengan aturan di supabase/005_custom_foods.sql)
const CUSTOM_LIMITS = {
  kcal: { min: 0, max: 900, label: 'kalori' },
  protein: { min: 0, max: 100, label: 'protein' },
  carbs: { min: 0, max: 100, label: 'karbohidrat' },
  fat: { min: 0, max: 100, label: 'lemak' },
  price: { min: 1, max: 1000000, label: 'harga' },
  portionGrams: { min: 1, max: 1000, label: 'berat per porsi' },
}

// "  Ubi   Jalar " -> "ubi jalar". Dipakai untuk membandingkan nama, bukan untuk ditampilkan.
function normalizeName(name) {
  return String(name || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

// Nama yang ditampilkan: spasi dirapikan, huruf sesuai ketikan pengguna
function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim()
}

// Angka dari kolom isian; koma dianggap titik desimal ("2,5" -> 2.5)
function toAmount(value) {
  if (value === '' || value === null || value === undefined) return NaN
  return Number(String(value).replace(',', '.'))
}

function findSameName(name, foods) {
  const key = normalizeName(name)
  return foods.find((f) => normalizeName(f.name) === key) || null
}

// Hasil: objek { namaKolom: pesan }. Kosong berarti valid.
function validateCustomFood(input, foods) {
  const errors = {}
  const name = cleanName(input.name)
  if (name.length < 2) errors.name = 'Nama minimal 2 huruf.'
  else if (name.length > 40) errors.name = 'Nama maksimal 40 huruf.'
  else {
    const same = findSameName(name, foods)
    if (same) errors.name = `"${same.name}" sudah ada di daftar bahan.`
  }
  if (!CATEGORIES[input.category]) errors.category = 'Pilih kategori bahan.'

  const n = {}
  for (const [key, rule] of Object.entries(CUSTOM_LIMITS)) {
    n[key] = toAmount(input[key])
    if (!Number.isFinite(n[key]) || n[key] < rule.min || n[key] > rule.max) {
      errors[key] = `Isi ${rule.label} antara ${fmt(rule.min)} dan ${fmt(rule.max)}.`
    }
  }
  if (!errors.protein && !errors.carbs && !errors.fat) {
    if (n.protein + n.carbs + n.fat > 100) {
      errors.fat = 'Protein + karbohidrat + lemak tidak boleh lebih dari 100 g per 100 g bahan.'
    } else if (!errors.kcal) {
      // Kalori harus kira-kira cocok dengan makronya (4 kkal/g protein & karbo, 9 kkal/g lemak)
      const estimate = 4 * n.protein + 4 * n.carbs + 9 * n.fat
      if (Math.abs(n.kcal - estimate) > Math.max(40, estimate * 0.25)) {
        errors.kcal = `Kalori tidak cocok dengan makronya. Dari protein, karbohidrat, dan lemak seharusnya sekitar ${fmt(estimate)} kkal.`
      }
    }
  }
  if (!String(input.portionUnit || '').trim()) errors.portionUnit = 'Isi satuan porsi, misalnya potong atau mangkuk.'
  return errors
}

function newCustomId() {
  return 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

// Bentuk bahan tambahan sama dengan bahan di js/data/foods.js, jadi semua fitur bisa langsung memakainya
function makeCustomFood(input, id = newCustomId()) {
  const round1 = (v) => Math.round(toAmount(v) * 10) / 10
  return {
    id,
    name: cleanName(input.name),
    category: input.category,
    kcal: round1(input.kcal),
    protein: round1(input.protein),
    carbs: round1(input.carbs),
    fat: round1(input.fat),
    price: Math.round(toAmount(input.price)),
    unit: 'g',
    group: id,
    portion: { grams: Math.round(toAmount(input.portionGrams)), unit: cleanName(input.portionUnit).toLowerCase() },
    custom: true,
    source: input.source || null,
    sourceId: input.sourceId || null,
  }
}
