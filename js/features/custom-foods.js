/*
 * NutriTrack: fitur bahan tambahan
 * Pengguna bisa menambah bahan yang belum ada di daftar (misalnya bahan khas daerahnya).
 * Bahan tambahan hanya terlihat di akun pemiliknya dan langsung bisa dipakai di semua menu.
 */
'use strict'

const emptyCustomForm = (name = '') => ({
  open: false,
  name,
  category: '',
  kcal: '',
  protein: '',
  carbs: '',
  fat: '',
  price: '',
  portionUnit: 'porsi',
  portionGrams: '100',
  tried: false, // true setelah tombol Simpan ditekan: semua pesan error ditampilkan
})
ui.customForm = emptyCustomForm()

function fieldError(F, errors, key) {
  const shown = F.tried || (key === 'name' && F.name.trim().length >= 2)
  return shown && errors[key] ? `<p class="error">${esc(errors[key])}</p>` : ''
}

function numberField(F, errors, key, label, suffix) {
  return `
    <label class="field">
      <span>${label}</span>
      <div class="input-suffix">
        <input type="text" inputmode="decimal" value="${esc(F[key])}" data-input="cf-field" data-field="${key}" data-focus="cf-${key}" placeholder="0">
        <em>${suffix}</em>
      </div>
      ${fieldError(F, errors, key)}
    </label>`
}

function viewCustomForm() {
  const F = ui.customForm
  const foods = getFoods()
  const errors = validateCustomFood(F, foods)
  return `
  <form class="custom-form" data-submit="cf-save" novalidate>
    <label class="field">
      <span>Nama bahan</span>
      <input value="${esc(F.name)}" maxlength="40" data-input="cf-field" data-field="name" data-focus="cf-name" placeholder="Contoh: Ubi jalar ungu">
      ${fieldError(F, errors, 'name')}
    </label>
    <label class="field">
      <span>Kategori</span>
      <select data-change="cf-field" data-field="category">
        <option value="">Pilih kategori</option>
        ${Object.entries(CATEGORIES).map(([id, label]) => `<option value="${id}" ${F.category === id ? 'selected' : ''}>${label}</option>`).join('')}
      </select>
      ${fieldError(F, errors, 'category')}
    </label>
    <p class="muted">Nilai gizi per 100 g bahan:</p>
    <div class="cf-grid">
      ${numberField(F, errors, 'kcal', 'Kalori', 'kkal')}
      ${numberField(F, errors, 'protein', 'Protein', 'g')}
      ${numberField(F, errors, 'carbs', 'Karbohidrat', 'g')}
      ${numberField(F, errors, 'fat', 'Lemak', 'g')}
    </div>
    <div class="cf-grid">
      ${numberField(F, errors, 'price', 'Harga per 100 g', 'Rp')}
      <label class="field">
        <span>Satuan porsi</span>
        <div class="input-suffix"><input value="${esc(F.portionUnit)}" maxlength="20" data-input="cf-field" data-field="portionUnit" data-focus="cf-portionUnit" placeholder="potong"></div>
        ${fieldError(F, errors, 'portionUnit')}
      </label>
      ${numberField(F, errors, 'portionGrams', 'Berat 1 porsi', 'g')}
    </div>
    <div class="actions">
      <button type="submit" class="btn primary">Simpan bahan</button>
      <button type="button" class="btn" data-action="cf-cancel">Batal</button>
    </div>
  </form>`
}

function viewCustomRow(f) {
  return `
    <li class="custom-row">
      <div class="stock-main">
        <span class="stock-name">${esc(f.name)}</span>
        <span class="stock-subs">${CATEGORIES[f.category]} · ${fmt(f.kcal)} kkal · ${fmt(f.protein, 1)} g protein · 1 ${esc(f.portion.unit)} = ${fmt(f.portion.grams)} g</span>
      </div>
      <button class="link small danger-text" data-action="cf-delete" data-id="${f.id}">Hapus</button>
    </li>`
}

function viewCustomPanel() {
  const F = ui.customForm
  const mine = state.customFoods
  return `
  <section class="panel custom-panel" id="custom-panel">
    <div class="panel-head">
      <h2>Bahan tambahanmu</h2>
      ${F.open ? '' : '<button class="btn primary" data-action="cf-open">+ Tambah bahan</button>'}
    </div>
    <p class="muted">Untuk bahan yang belum ada di daftar, misalnya bahan khas daerahmu. Bahan tambahan hanya terlihat di akunmu dan langsung bisa dipakai di Catat makan dan Rencana budget.</p>
    ${F.open ? viewCustomForm() : ''}
    ${mine.length ? `<ul class="rows">${mine.map(viewCustomRow).join('')}</ul>` : F.open ? '' : '<p class="empty">Belum ada bahan tambahan.</p>'}
  </section>`
}

AppSlots.add('stock-top', viewCustomPanel)

function saveCustomFood() {
  const F = ui.customForm
  F.tried = true
  const errors = validateCustomFood(F, getFoods())
  if (Object.keys(errors).length) return render()
  const food = makeCustomFood(F)
  ui.customForm = emptyCustomForm()
  setState('customFoods', [...state.customFoods, food])
  pushToast('Bahan ditambahkan', `${food.name} sudah bisa dipilih di Catat makan dan Rencana budget.`)
}

function deleteCustomFood(id) {
  const food = state.customFoods.find((f) => f.id === id)
  if (!food) return
  // Bahan yang sudah dicatat tidak boleh dihapus supaya riwayat makan tetap utuh
  const used = Object.values(state.logs).flat().filter((e) => e.foodId === id).length
  if (used) return pushToast('Bahan tidak bisa dihapus', `${food.name} dipakai di ${used} catatan makan. Hapus catatannya dulu.`)
  if (!window.confirm(`Hapus bahan "${food.name}"?`)) return
  setState('customFoods', state.customFoods.filter((f) => f.id !== id))
  if (id in state.stock) {
    const { [id]: _s, ...stock } = state.stock
    setState('stock', stock)
  }
  if (id in state.prices) {
    const { [id]: _p, ...prices } = state.prices
    setState('prices', prices)
  }
}

App.on('click', {
  'cf-open': (el) => {
    ui.customForm = { ...emptyCustomForm(el.dataset.name || ''), open: true }
    ui.tab = 'stok'
    render()
    document.getElementById('custom-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    document.querySelector('[data-focus="cf-name"]')?.focus()
  },
  'cf-cancel': () => {
    ui.customForm = emptyCustomForm()
    render()
  },
  'cf-delete': (el) => deleteCustomFood(el.dataset.id),
})

function updateCustomField(el) {
  const F = ui.customForm
  F[el.dataset.field] = el.value
  render()
}

App.on('input', { 'cf-field': updateCustomField })
App.on('change', { 'cf-field': updateCustomField })
App.on('submit', {
  'cf-save': (el, e) => {
    e.preventDefault()
    saveCustomFood()
  },
})
