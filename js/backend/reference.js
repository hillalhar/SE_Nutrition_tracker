/*
 * NutriTrack: daftar bahan acuan (lapisan data)
 * Mengambil tabel food_reference dari Supabase (data TKPI yang diimpor tim) dan menyimpannya di browser.
 * Pencarian dilakukan di perangkat dengan js/logic/fuzzy.js, jadi tetap jalan saat offline.
 * Kalau tabel belum ada atau aplikasi offline, dipakai data contoh di js/data/reference-contoh.js.
 */
'use strict'

const Reference = (() => {
  const CACHE_KEY = 'nt_reference_cache'
  const cached = load(CACHE_KEY, null)
  let rows = cached && cached.rows && cached.rows.length ? cached.rows : REFERENCE_SAMPLE
  let origin = cached && cached.rows && cached.rows.length ? 'server' : 'contoh' // contoh | server
  let loading = false

  // Supabase membatasi 1000 baris per permintaan, jadi diambil per halaman
  async function refresh() {
    const db = Backend.client
    if (!db || loading) return
    loading = true
    try {
      const all = []
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db.from('food_reference').select('*').order('id', { ascending: true }).range(from, from + 999)
        if (error) throw error
        all.push(...data)
        if (data.length < 1000) break
      }
      if (all.length) {
        rows = all
        origin = 'server'
        save(CACHE_KEY, { at: Date.now(), rows: all })
        AppEvents.emit('reference-updated')
      }
    } catch {
      // Tabel belum dibuat (SQL tahap 17 belum dijalankan) atau offline: tetap pakai data yang ada
    } finally {
      loading = false
    }
  }

  AppEvents.listen('backend-status', (status) => {
    if (status === 'online') refresh()
  })

  return {
    get rows() {
      return rows
    },
    get origin() {
      return origin
    },
    refresh,
    search(query, options) {
      return searchReference(query, rows, options)
    },
    find(source, sourceId) {
      return rows.find((r) => r.source === source && String(r.source_id) === String(sourceId)) || null
    },
  }
})()
