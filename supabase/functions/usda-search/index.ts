// Supabase Edge Function: usda-search
// Mencari bahan di USDA FoodData Central dan menyimpan hasilnya ke tabel food_reference (sebagai cache).
//
// Deploy (sekali, dari folder repo, butuh Supabase CLI):
//   supabase login
//   supabase link --project-ref <ref-project>
//   supabase secrets set USDA_API_KEY=<kunci dari https://fdc.nal.usda.gov/api-key-signup>
//   supabase functions deploy usda-search
//
// Kunci USDA dan kunci service_role hanya ada di server Supabase, tidak pernah dikirim ke browser.
import { createClient } from 'npm:@supabase/supabase-js@2.105.0'
import { searchUsda, UsdaError } from './usda.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

type CacheTable = {
  from(table: string): { upsert(rows: unknown[], options: { onConflict: string }): PromiseLike<{ error: { message: string } | null }> }
}

export type Deps = {
  apiKey: string | undefined
  fetch: typeof fetch
  db: CacheTable | null
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Gunakan metode POST.' }, 405)

  let q = ''
  try {
    q = String((await req.json()).q ?? '').trim()
  } catch {
    return json({ error: 'Body harus JSON, contoh: {"q": "ubi ungu"}.' }, 400)
  }
  if (q.length < 2 || q.length > 60) return json({ error: 'Nama bahan harus 2 sampai 60 huruf.' }, 400)

  try {
    const out = await searchUsda({ q, apiKey: deps.apiKey, fetchFn: deps.fetch })
    if (out.results.length && deps.db) {
      const { error } = await deps.db.from('food_reference').upsert(out.results, { onConflict: 'source,source_id' })
      // Cache gagal tidak menggagalkan pencarian: hasil tetap dikirim ke pengguna
      if (error) console.error('Gagal menyimpan cache food_reference:', error.message)
    }
    return json(out)
  } catch (err) {
    const status = err instanceof UsdaError ? err.status : 500
    return json({ error: err instanceof Error ? err.message : 'Terjadi kesalahan.' }, status)
  }
}

function defaultDeps(): Deps {
  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  return {
    apiKey: Deno.env.get('USDA_API_KEY'),
    fetch,
    db: url && serviceKey ? (createClient(url, serviceKey, { auth: { persistSession: false } }) as unknown as CacheTable) : null,
  }
}

if (import.meta.main) {
  const deps = defaultDeps()
  Deno.serve((req) => handle(req, deps))
}
