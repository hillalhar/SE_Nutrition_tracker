// Unit test logika usda-search. Jalankan: `deno test` (di folder ini) atau `node --test usda.test.js`
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { translateQuery, mapUsdaFood, guessCategory, searchUsda } from './usda.js'

// Contoh potongan respons USDA FoodData Central (format /v1/foods/search)
const SAMPLE = {
  foods: [
    {
      fdcId: 168483,
      description: 'Sweet potato, raw, unprepared',
      dataType: 'SR Legacy',
      foodCategory: 'Vegetables and Vegetable Products',
      foodNutrients: [
        { nutrientNumber: '208', nutrientName: 'Energy', unitName: 'KCAL', value: 86 },
        { nutrientNumber: '203', nutrientName: 'Protein', unitName: 'G', value: 1.57 },
        { nutrientNumber: '204', nutrientName: 'Total lipid (fat)', unitName: 'G', value: 0.05 },
        { nutrientNumber: '205', nutrientName: 'Carbohydrate, by difference', unitName: 'G', value: 20.1 },
      ],
    },
    {
      fdcId: 2346404,
      description: 'Kale, raw',
      dataType: 'Foundation',
      foodCategory: 'Vegetables and Vegetable Products',
      // Data Foundation sering tidak punya 208, tapi punya energi Atwater (958)
      foodNutrients: [
        { nutrientNumber: '958', nutrientName: 'Energy (Atwater Specific Factors)', unitName: 'KCAL', value: 42.8 },
        { nutrientNumber: '203', nutrientName: 'Protein', unitName: 'G', value: 2.92 },
        { nutrientNumber: '204', nutrientName: 'Total lipid (fat)', unitName: 'G', value: 1.49 },
        { nutrientNumber: '205', nutrientName: 'Carbohydrate, by difference', unitName: 'G', value: 4.42 },
      ],
    },
    { fdcId: 999, description: 'Incomplete item', foodNutrients: [{ nutrientNumber: '203', unitName: 'G', value: 1 }] },
  ],
}

test('frasa terpanjang diterjemahkan dulu, kata yang tidak dikenal dibiarkan', () => {
  assert.deepEqual(translateQuery('Dada  Ayam'), { query: 'chicken breast', translated: true })
  assert.deepEqual(translateQuery('ubi jalar ungu'), { query: 'sweet potato purple', translated: true })
  assert.deepEqual(translateQuery('quinoa'), { query: 'quinoa', translated: false })
})

test('"tahu" diterjemahkan menjadi tofu, bukan know', () => {
  assert.equal(translateQuery('tahu').query, 'tofu')
})

test('hasil USDA dipetakan ke baris food_reference', () => {
  const row = mapUsdaFood(SAMPLE.foods[0], 'Ubi Jalar')
  assert.deepEqual(row, {
    source: 'USDA', source_id: '168483', name_id: 'Sweet potato, raw, unprepared', name_en: 'Sweet potato, raw, unprepared',
    aliases: ['ubi jalar'], category: 'sayur', kcal: 86, protein: 1.6, carbs: 20.1, fat: 0.1,
  })
})

test('energi Atwater dipakai kalau energi 208 tidak ada; data tidak lengkap dibuang', () => {
  assert.equal(mapUsdaFood(SAMPLE.foods[1]).kcal, 42.8)
  assert.equal(mapUsdaFood(SAMPLE.foods[2]), null)
})

test('kategori USDA ditebak ke kategori NutriTrack', () => {
  assert.equal(guessCategory('Poultry Products'), 'protein-hewani')
  assert.equal(guessCategory('Legumes and Legume Products'), 'protein-nabati')
  assert.equal(guessCategory({ description: 'Fruits and Fruit Juices' }), 'buah')
  assert.equal(guessCategory('Spices and Herbs'), null)
})

test('searchUsda memanggil API dengan query terjemahan dan mengembalikan baris valid', async () => {
  let called
  const fetchFn = async (url, init) => {
    called = { url, body: JSON.parse(init.body) }
    return new Response(JSON.stringify(SAMPLE), { status: 200 })
  }
  const out = await searchUsda({ q: 'kubis keriting', apiKey: 'KUNCI', fetchFn })
  assert.match(called.url, /api_key=KUNCI/)
  assert.deepEqual(called.body, { query: 'kale', dataType: ['Foundation', 'SR Legacy'], pageSize: 5 })
  assert.equal(out.translated, true)
  assert.equal(out.results.length, 2)
})

test('kunci API kosong atau ditolak memberi error yang jelas', async () => {
  await assert.rejects(searchUsda({ q: 'apel', apiKey: '', fetchFn: async () => null }), /USDA_API_KEY/)
  const denied = async () => new Response('{}', { status: 403 })
  await assert.rejects(searchUsda({ q: 'apel', apiKey: 'x', fetchFn: denied }), /ditolak/)
})
