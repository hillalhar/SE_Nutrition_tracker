/*
 * NutriTrack: koneksi ke Supabase (lapisan data, bagian server)
 * Memuat library Supabase, membuat client, dan mengurus login.
 * Kalau js/backend/config.js kosong, aplikasi berjalan offline seperti sebelumnya.
 */
'use strict'

const Backend = (() => {
  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.0/dist/umd/supabase.js'
  let client = null
  let status = 'offline' // offline | connecting | online | error
  let lastError = ''
  let user = null

  function setStatus(next, err = '') {
    status = next
    lastError = err
    AppEvents.emit('backend-status', status)
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script')
      el.src = src
      el.onload = resolve
      el.onerror = () => reject(new Error('Library Supabase gagal dimuat. Cek koneksi internet.'))
      document.head.appendChild(el)
    })
  }

  // Mengecek URL dan kunci tanpa butuh tabel apa pun
  async function ping() {
    let res
    try {
      res = await fetch(`${BACKEND_CONFIG.url}/auth/v1/settings`, { headers: { apikey: BACKEND_CONFIG.anonKey } })
    } catch {
      throw new Error('Server tidak bisa dihubungi. Cek koneksi internet dan URL di config.js.')
    }
    if (res.status === 401 || res.status === 403) throw new Error('Kunci anon di config.js ditolak server.')
    if (!res.ok) throw new Error(`Server menjawab dengan kode ${res.status}. Cek URL di config.js.`)
  }

  // Dipanggil setiap status login berubah; fitur lain mendengarkan event 'auth-changed'
  function setUser(next) {
    const changed = (next ? next.id : null) !== (user ? user.id : null)
    user = next ? { id: next.id, email: next.email } : null
    if (changed) AppEvents.emit('auth-changed', user)
  }

  return {
    get status() {
      return status
    },
    get lastError() {
      return lastError
    },
    get client() {
      return status === 'online' ? client : null
    },
    get user() {
      return user
    },
    isConfigured() {
      return Boolean(BACKEND_CONFIG.url && BACKEND_CONFIG.anonKey)
    },
    async connect() {
      if (!this.isConfigured()) return setStatus('offline')
      setStatus('connecting')
      try {
        if (!window.supabase) await loadScript(SUPABASE_JS)
        client = window.supabase.createClient(BACKEND_CONFIG.url, BACKEND_CONFIG.anonKey)
        await ping()
        setStatus('online')
        // Sesi login tersimpan oleh Supabase di browser, jadi tidak perlu login ulang setiap membuka aplikasi
        const { data } = await client.auth.getSession()
        setUser(data.session ? data.session.user : null)
        // setTimeout: jangan memanggil Supabase lagi di dalam callback ini (anjuran dokumentasi Supabase)
        client.auth.onAuthStateChange((_event, session) => setTimeout(() => setUser(session ? session.user : null), 0))
      } catch (err) {
        setStatus('error', err.message || String(err))
      }
    },
    // Hasil: { needsConfirmation } = true kalau Supabase meminta konfirmasi email dulu
    async signUp(email, password) {
      const { data, error } = await client.auth.signUp({ email, password })
      if (error) throw error
      if (data.session) setUser(data.session.user)
      return { needsConfirmation: !data.session }
    },
    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
      setUser(data.user)
    },
    async signOut() {
      await client.auth.signOut()
      setUser(null)
    },
  }
})()
