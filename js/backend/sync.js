/*
 * NutriTrack: sinkronisasi data ke database (lapisan data, bagian server)
 *
 * Cara kerja:
 * - localStorage tetap jadi tempat simpan utama di perangkat, jadi aplikasi terasa cepat dan tetap
 *   jalan saat sinyal hilang.
 * - Saat masuk akun: data di akun dimuat ke perangkat. Kalau sebuah tabel belum pernah diisi dari akun
 *   ini (akun baru, atau tabel baru di tahap berikutnya), data di perangkat dikirim ke akun.
 * - Setiap setState() di state.js memicu event 'state-changed'; perubahan itu langsung dikirim ke tabel
 *   yang bersangkutan. Fitur tidak perlu tahu apa-apa soal database.
 *
 * Setiap tabel didaftarkan oleh file di js/backend/tables/ lewat Sync.register().
 */
'use strict'

const Sync = (() => {
  const tables = []
  let status = 'idle' // idle (belum masuk akun) | syncing | synced | error
  let lastError = ''
  let loading = false // true saat data akun pertama kali dimuat
  let started = false // true setelah data akun berhasil dimuat sekali
  let queue = Promise.resolve()
  let pending = 0

  function setStatus(next, err = '') {
    status = next
    lastError = err
    AppEvents.emit('sync-status', status)
    render()
  }

  const ctx = () => ({ db: Backend.client, userId: Backend.user.id })

  // Supabase tidak melempar error, tapi mengembalikan { error }. Ubah jadi exception supaya bisa di-catch.
  function check(result) {
    if (result && result.error) throw result.error
    return result ? result.data : null
  }

  // Pesan error dalam bahasa yang dimengerti pengguna (dan anggota tim yang lupa menjalankan SQL)
  function describe(err) {
    const msg = (err && err.message) || String(err)
    if (err && err.code === '42P01') return 'Tabel belum dibuat di Supabase. Jalankan file SQL di folder supabase/.'
    if (err && err.code === 'PGRST204') return 'Kolom belum ada di database. Jalankan file SQL terbaru di folder supabase/.'
    if (err && err.code === '42501') return 'Ditolak aturan keamanan database (RLS). Pastikan sudah masuk akun.'
    if (err && err.code === '23505') return 'Ditolak database karena datanya kembar (misalnya nama bahan yang sama). Muat ulang halaman.'
    if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'Tidak ada koneksi internet. Perubahan tersimpan di perangkat ini.'
    return msg
  }

  // Kolom profil, budget, dan pengaturan notifikasi ada di satu baris tabel profiles
  async function saveProfileFields(c, fields) {
    check(await c.db.from('profiles').upsert({ user_id: c.userId, ...fields, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }))
  }

  // Mengganti semua baris milik pengguna di sebuah tabel dengan data dari perangkat
  async function replaceRows(c, table, rows) {
    check(await c.db.from(table).delete().eq('user_id', c.userId))
    if (rows.length) check(await c.db.from(table).insert(rows.map((r) => ({ ...r, user_id: c.userId }))))
  }

  async function fetchRows(c, table, orderBy) {
    let q = c.db.from(table).select('*').eq('user_id', c.userId)
    if (orderBy) q = q.order(orderBy, { ascending: true })
    return check(await q) || []
  }

  // ---------- Saat masuk akun ----------
  async function start() {
    loading = true
    setStatus('syncing')
    try {
      const c = ctx()
      let row = check(await c.db.from('profiles').select('*').eq('user_id', c.userId).maybeSingle())
      if (!row) {
        check(await c.db.from('profiles').insert({ user_id: c.userId }))
        row = { initialized_tables: [] }
      }
      const done = new Set(row.initialized_tables || [])
      let uploaded = false
      for (const t of tables) {
        if (done.has(t.id)) {
          const data = await t.pull(c, row)
          Object.entries(data).forEach(([key, value]) => replaceState(key, value))
        } else {
          await t.pushAll(c, state)
          done.add(t.id)
          uploaded = true
        }
      }
      if (uploaded) {
        check(await c.db.from('profiles').update({ initialized_tables: [...done] }).eq('user_id', c.userId))
        if (state.profile) pushToast('Data tersimpan di akunmu', 'Data di perangkat ini sudah dikirim ke akunmu.')
      }
      ui.form = { ...(state.profile || DEFAULT_PROFILE) }
      loading = false
      started = true
      setStatus('synced')
    } catch (err) {
      loading = false
      setStatus('error', describe(err))
      pushToast('Data akun gagal dimuat', describe(err))
    }
  }

  // ---------- Setiap data berubah ----------
  function onStateChanged({ key, prev, value }) {
    if (!Backend.user || loading) return
    const t = tables.find((x) => x.keys.includes(key))
    if (!t) return
    pending += 1
    if (status !== 'error') setStatus('syncing')
    queue = queue
      .then(() => t.push(ctx(), key, prev, value))
      .then(
        () => {
          pending -= 1
          if (!pending && status !== 'error') setStatus('synced')
        },
        (err) => {
          pending -= 1
          setStatus('error', describe(err))
        },
      )
  }

  // ---------- Kirim ulang semua data (tombol "Coba lagi") ----------
  function retry() {
    if (!Backend.user) return
    if (!started) return start() // pemuatan awal yang gagal diulang dari awal
    setStatus('syncing')
    queue = queue
      .then(async () => {
        const c = ctx()
        await saveProfileFields(c, {})
        for (const t of tables) await t.pushAll(c, state)
      })
      .then(
        () => setStatus('synced'),
        (err) => setStatus('error', describe(err)),
      )
    return queue
  }

  // ---------- Hapus semua data di akun (tombol "Hapus semua data") ----------
  async function deleteRemoteData() {
    const c = ctx()
    for (const t of [...tables].reverse()) await t.wipe(c)
  }

  AppEvents.listen('auth-changed', (user) => {
    started = false
    if (user) start()
    else setStatus('idle')
  })
  AppEvents.listen('state-changed', onStateChanged)

  return {
    // table = { id, keys, pull(c, profileRow), push(c, key, prev, value), pushAll(c, state), wipe(c) }
    register(table) {
      tables.push(table)
    },
    get status() {
      return status
    },
    get lastError() {
      return lastError
    },
    get loading() {
      return loading
    },
    retry,
    deleteRemoteData,
    // dipakai file di js/backend/tables/
    check,
    saveProfileFields,
    replaceRows,
    fetchRows,
  }
})()
