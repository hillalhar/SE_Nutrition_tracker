// Uji handler Edge Function dengan fetch & database tiruan. Jalankan: `deno test --allow-env`
import assert from 'node:assert/strict'
import { handle } from './index.ts'

const usdaResponse = {
  foods: [{
    fdcId: 168483, description: 'Sweet potato, raw, unprepared', foodCategory: 'Vegetables and Vegetable Products',
    foodNutrients: [
      { nutrientNumber: '208', unitName: 'KCAL', value: 86 }, { nutrientNumber: '203', unitName: 'G', value: 1.57 },
      { nutrientNumber: '204', unitName: 'G', value: 0.05 }, { nutrientNumber: '205', unitName: 'G', value: 20.1 },
    ],
  }],
}

function deps(cacheError: string | null = null) {
  const saved: unknown[] = []
  return {
    saved,
    deps: {
      apiKey: 'KUNCI',
      fetch: (async () => new Response(JSON.stringify(usdaResponse), { status: 200 })) as typeof fetch,
      db: { from: () => ({ upsert: (rows: unknown[]) => { saved.push(...rows); return Promise.resolve({ error: cacheError ? { message: cacheError } : null }) } }) },
    },
  }
}

const post = (body: unknown) => new Request('http://localhost/usda-search', { method: 'POST', body: JSON.stringify(body) })

Deno.test('mengembalikan hasil dan menyimpan cache ke food_reference', async () => {
  const d = deps()
  const res = await handle(post({ q: 'ubi jalar' }), d.deps)
  const body = await res.json()
  assert.equal(res.status, 200)
  assert.equal(body.query, 'sweet potato')
  assert.equal(body.results[0].source_id, '168483')
  assert.equal(d.saved.length, 1)
})

Deno.test('cache gagal tidak menggagalkan pencarian', async () => {
  const res = await handle(post({ q: 'ubi jalar' }), deps('permission denied').deps)
  assert.equal(res.status, 200)
})

Deno.test('input tidak valid ditolak dengan 400, OPTIONS untuk CORS', async () => {
  assert.equal((await handle(post({ q: 'a' }), deps().deps)).status, 400)
  assert.equal((await handle(new Request('http://localhost', { method: 'POST', body: 'bukan json' }), deps().deps)).status, 400)
  const pre = await handle(new Request('http://localhost', { method: 'OPTIONS' }), deps().deps)
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), '*')
})

Deno.test('kunci USDA belum diatur -> 500 dengan pesan jelas', async () => {
  const d = deps().deps
  const res = await handle(post({ q: 'apel' }), { ...d, apiKey: undefined })
  assert.equal(res.status, 500)
  assert.equal((await res.json()).error.includes('USDA_API_KEY'), true)
})
