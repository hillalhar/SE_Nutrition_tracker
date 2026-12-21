/*
 * NutriTrack: fitur akun & status server
 * Status koneksi & sinkronisasi di header, layar masuk/daftar, dan tombol keluar akun.
 */
'use strict'

ui.guest = load('nt_guest', false) // true = memilih memakai aplikasi tanpa akun
ui.auth = { mode: 'masuk', email: '', password: '', busy: false, error: '', info: '' }

// Pesan error Supabase dalam bahasa Indonesia
function authMessage(err) {
  const msg = (err && err.message) || ''
  if (/invalid login credentials/i.test(msg)) return 'Email atau kata sandi salah.'
  if (/already registered|already exists/i.test(msg)) return 'Email ini sudah terdaftar. Silakan masuk.'
  if (/email not confirmed/i.test(msg)) return 'Email belum dikonfirmasi. Buka link konfirmasi di emailmu dulu.'
  if (/password should be at least|weak/i.test(msg)) return 'Kata sandi minimal 6 karakter.'
  if (/rate limit|too many/i.test(msg)) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  if (/fetch|network/i.test(msg)) return 'Tidak ada koneksi internet.'
  return msg || 'Terjadi kesalahan. Coba lagi.'
}

const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// ---------- Layar masuk / daftar ----------
function viewAuth() {
  const A = ui.auth
  const isLogin = A.mode === 'masuk'
  const canSubmit = validEmail(A.email) && A.password.length >= 6 && !A.busy
  const serverDown = Backend.status === 'error'
  return `
  <div class="auth">
    <div class="auth-card">
      ${brand()}
      <h1>${isLogin ? 'Masuk ke akunmu' : 'Buat akun NutriTrack'}</h1>
      <p class="lead">Dengan akun, profil dan catatan makanmu tersimpan di database dan bisa dibuka dari HP maupun laptop.</p>
      ${serverDown ? `
        <div class="notice">
          <p><b>Server belum bisa dihubungi.</b> ${esc(Backend.lastError)}</p>
          <button class="btn" data-action="backend-retry">Coba lagi</button>
        </div>` : `
        <div class="segmented">
          <label class="${isLogin ? 'is-on' : ''}"><input type="radio" name="auth-mode" value="masuk" ${isLogin ? 'checked' : ''} data-input="auth-mode">Masuk</label>
          <label class="${isLogin ? '' : 'is-on'}"><input type="radio" name="auth-mode" value="daftar" ${isLogin ? '' : 'checked'} data-input="auth-mode">Daftar</label>
        </div>
        <form class="auth-form" data-submit="auth" novalidate>
          <label class="field">
            <span>Email</span>
            <input type="text" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="${esc(A.email)}" data-input="auth-field" data-field="email" data-focus="auth-email" placeholder="nama@email.com">
          </label>
          <label class="field">
            <span>Kata sandi</span>
            <input type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" value="${esc(A.password)}" data-input="auth-field" data-field="password" data-focus="auth-password" placeholder="Minimal 6 karakter">
          </label>
          ${A.error ? `<p class="error" role="alert">${esc(A.error)}</p>` : ''}
          ${A.info ? `<p class="auth-info" role="status">${esc(A.info)}</p>` : ''}
          <button type="submit" class="btn primary" ${canSubmit ? '' : 'disabled'}>${A.busy ? 'Memproses…' : isLogin ? 'Masuk' : 'Daftar'}</button>
        </form>`}
      <div class="auth-guest">
        <button class="link" data-action="auth-guest">Pakai tanpa akun</button>
        <small>Data hanya tersimpan di browser ini. Kamu bisa masuk kapan saja nanti.</small>
      </div>
    </div>
  </div>`
}

function viewLoading(text) {
  return `<div class="auth"><div class="auth-card is-loading">${brand()}<p class="lead">${text}</p></div></div>`
}

// Layar yang menutupi aplikasi sebelum pengguna masuk atau memilih tanpa akun
App.setGate(() => {
  if (!Backend.isConfigured() || Backend.user && !Sync.loading) return null
  if (Backend.user) return viewLoading('Memuat data dari akunmu…')
  if (ui.guest) return null
  if (Backend.status === 'connecting' || Backend.status === 'offline') return viewLoading('Menghubungkan ke server…')
  return viewAuth()
})

async function submitAuth() {
  const A = ui.auth
  A.busy = true
  A.error = ''
  A.info = ''
  render()
  try {
    if (A.mode === 'masuk') {
      await Backend.signIn(A.email.trim(), A.password)
    } else {
      const { needsConfirmation } = await Backend.signUp(A.email.trim(), A.password)
      if (needsConfirmation) {
        A.mode = 'masuk'
        A.info = 'Akun dibuat. Buka link konfirmasi yang dikirim ke emailmu, lalu masuk di sini.'
      }
    }
    A.password = ''
  } catch (err) {
    A.error = authMessage(err)
  }
  A.busy = false
  render()
}

async function signOut() {
  if (!window.confirm('Keluar dari akun? Data di perangkat ini akan dihapus, tapi tetap aman di akunmu.')) return
  await Backend.signOut()
  clearLocalData()
  window.location.reload()
}

// ---------- Status di header ----------
function statusChip() {
  if (Backend.user) {
    const label = { syncing: 'Menyimpan…', synced: 'Tersimpan di akun', error: 'Gagal menyimpan', idle: 'Terhubung' }[Sync.status]
    return `
      <div class="account">
        <button class="server-chip is-${Sync.status}" data-action="sync-retry" title="${esc(Sync.lastError || Backend.user.email)}" ${Sync.status === 'error' ? '' : 'disabled'}>${label}${Sync.status === 'error' ? ' · Coba lagi' : ''}</button>
        <button class="link small" data-action="sign-out">Keluar</button>
      </div>`
  }
  if (Backend.isConfigured() && ui.guest) return '<button class="server-chip" data-action="auth-open" title="Data hanya di perangkat ini">Tanpa akun · Masuk</button>'
  const s = Backend.status
  if (s === 'offline') return '<span class="server-chip" title="js/backend/config.js masih kosong, data hanya di perangkat ini">Mode offline</span>'
  if (s === 'connecting') return '<span class="server-chip is-syncing">Menghubungkan…</span>'
  if (s === 'error') return `<button class="server-chip is-error" data-action="backend-retry" title="${esc(Backend.lastError)}">Server error · Coba lagi</button>`
  return '<span class="server-chip is-online" title="Terhubung ke Supabase">Terhubung ke server</span>'
}

AppSlots.add('header', statusChip)
AppEvents.listen('backend-status', () => render())
AppEvents.listen('auth-changed', () => render())

App.on('click', {
  'backend-retry': () => Backend.connect(),
  'auth-guest': () => {
    ui.guest = true
    save('nt_guest', true)
    render()
  },
  'auth-open': () => {
    ui.guest = false
    save('nt_guest', false)
    render()
  },
  'sign-out': () => signOut(),
  'sync-retry': () => Sync.retry(),
})

App.on('input', {
  'auth-mode': (el) => {
    ui.auth = { ...ui.auth, mode: el.value, error: '', info: '' }
    render()
  },
  'auth-field': (el) => {
    ui.auth[el.dataset.field] = el.value
    render()
  },
})

App.on('submit', {
  auth: (el, e) => {
    e.preventDefault()
    const A = ui.auth
    if (validEmail(A.email) && A.password.length >= 6 && !A.busy) submitAuth()
  },
})

// Saat internet kembali, data yang gagal terkirim dikirim ulang otomatis
window.addEventListener('online', () => {
  if (Backend.user && Sync.status === 'error') Sync.retry()
})

// Hubungkan ke server setelah semua file dimuat dan halaman pertama tergambar
window.addEventListener('DOMContentLoaded', () => Backend.connect())
