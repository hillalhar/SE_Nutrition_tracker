// Logika Edge Function usda-search: menerjemahkan nama, memanggil USDA FoodData Central,
// dan mengubah hasilnya menjadi baris tabel food_reference.
// Tidak bergantung pada Deno maupun Supabase, jadi bisa diuji dengan `deno test` atau `node --test`.
import { KAMUS } from './kamus.js'

export const USDA_SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search'

export class UsdaError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export function normalize(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

// "ubi jalar ungu" -> "sweet potato purple". Frasa terpanjang dicocokkan dulu ("dada ayam" sebelum "ayam").
// Kata yang tidak ada di kamus dibiarkan (pengguna mungkin mengetik dalam bahasa Inggris).
export function translateQuery(text) {
  const words = normalize(text).split(' ').filter(Boolean)
  const out = []
  let translated = false
  for (let i = 0; i < words.length; ) {
    let len = Math.min(3, words.length - i)
    for (; len > 0; len--) {
      const phrase = words.slice(i, i + len).join(' ')
      if (KAMUS[phrase]) {
        out.push(KAMUS[phrase])
        translated = true
        break
      }
    }
    if (len === 0) {
      out.push(words[i])
      len = 1
    }
    i += len
  }
  return { query: out.join(' '), translated }
}

// Nomor nutrien USDA: 208 = energi (kkal), 957/958 = energi Atwater (data Foundation), 203 protein, 204 lemak, 205 karbohidrat
function nutrient(food, numbers, unit) {
  for (const number of numbers) {
    const n = (food.foodNutrients || []).find(
      (x) => String(x.nutrientNumber) === number && (!unit || String(x.unitName || '').toUpperCase() === unit),
    )
    if (n && Number.isFinite(Number(n.value))) return Number(n.value)
  }
  return null
}

const CATEGORY_RULES = [
  [/vegetable/i, 'sayur'],
  [/fruit/i, 'buah'],
  [/legume/i, 'protein-nabati'],
  [/poultry|beef|pork|lamb|veal|game|finfish|shellfish|egg|sausage/i, 'protein-hewani'],
  [/dairy/i, 'susu'],
  [/fats and oils|nut and seed/i, 'lemak'],
  [/cereal|grain|pasta|baked/i, 'karbohidrat'],
]

export function guessCategory(foodCategory) {
  const text = typeof foodCategory === 'string' ? foodCategory : (foodCategory && foodCategory.description) || ''
  const hit = CATEGORY_RULES.find(([re]) => re.test(text))
  return hit ? hit[1] : null
}

const round1 = (v) => Math.round(v * 10) / 10

// Satu hasil USDA -> satu baris food_reference (nilai per 100 g). null kalau datanya tidak lengkap/tidak wajar.
export function mapUsdaFood(food, typedName = '') {
  const protein = nutrient(food, ['203'])
  const fat = nutrient(food, ['204'])
  const carbs = nutrient(food, ['205'])
  if (protein === null || fat === null || carbs === null) return null
  let kcal = nutrient(food, ['208', '957', '958'], 'KCAL')
  if (kcal === null) kcal = 4 * protein + 4 * carbs + 9 * fat
  const row = {
    source: 'USDA',
    source_id: String(food.fdcId),
    name_id: String(food.description || '').slice(0, 120),
    name_en: String(food.description || '').slice(0, 120),
    // Nama yang diketik pengguna disimpan sebagai alias, jadi pencarian berikutnya dalam bahasa Indonesia langsung ketemu
    aliases: normalize(typedName) ? [normalize(typedName)] : [],
    category: guessCategory(food.foodCategory),
    kcal: round1(kcal),
    protein: round1(protein),
    carbs: round1(carbs),
    fat: round1(fat),
  }
  const ok = row.name_id && row.kcal >= 0 && row.kcal <= 900 && [row.protein, row.carbs, row.fat].every((v) => v >= 0 && v <= 100)
  return ok ? row : null
}

export async function searchUsda({ q, apiKey, fetchFn, pageSize = 5 }) {
  if (!apiKey) throw new UsdaError('USDA_API_KEY belum diatur di Supabase (Edge Functions → Secrets).', 500)
  const { query, translated } = translateQuery(q)
  const res = await fetchFn(`${USDA_SEARCH_URL}?api_key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Foundation & SR Legacy = bahan mentah/dasar dengan nilai per 100 g (bukan produk bermerek)
    body: JSON.stringify({ query, dataType: ['Foundation', 'SR Legacy'], pageSize }),
  })
  if (res.status === 401 || res.status === 403) throw new UsdaError('API key USDA ditolak. Cek USDA_API_KEY.', 502)
  if (res.status === 429) throw new UsdaError('Batas permintaan ke USDA tercapai. Coba lagi nanti.', 503)
  if (!res.ok) throw new UsdaError(`Server USDA menjawab dengan kode ${res.status}.`, 502)
  const data = await res.json()
  const seen = new Set()
  const results = []
  for (const food of data.foods || []) {
    const row = mapUsdaFood(food, q)
    if (row && !seen.has(row.source_id)) {
      seen.add(row.source_id)
      results.push(row)
    }
  }
  return { query, translated, results }
}
