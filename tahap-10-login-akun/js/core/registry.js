/*
 * NutriTrack: registry fitur
 * Setiap file di js/features/ mendaftarkan menu, aksi, dan tugas berkalanya di sini.
 * Menambah fitur baru = menambah satu file fitur + satu tag <script> di index.html.
 */
'use strict'

const App = (() => {
  const tabs = []
  const handlers = { click: {}, input: {}, change: {}, submit: {} }
  const ticks = []
  let gate = null

  return {
    tabs,
    // tab = { id, label, order, view(ctx) }
    registerTab(tab) {
      tabs.push(tab)
      tabs.sort((a, b) => a.order - b.order)
    },
    has(id) {
      return tabs.some((t) => t.id === id)
    },
    // type = 'click' | 'input' | 'change' | 'submit'; map = { namaAksi: (elemen, event) => {} }
    on(type, map) {
      Object.assign(handlers[type], map)
    },
    handler(type, name) {
      return handlers[type][name]
    },
    // Tugas yang dijalankan setiap data berubah dan setiap 20 detik (misalnya cek pengingat)
    onTick(fn) {
      ticks.push(fn)
    },
    runTicks() {
      ticks.forEach((fn) => fn())
    },
    // Halaman yang menutupi aplikasi (misalnya layar login). fn() mengembalikan HTML atau null.
    setGate(fn) {
      gate = fn
    },
    gate() {
      return gate ? gate() : null
    },
  }
})()

// Event antar modul: modul data/backend memberi kabar tanpa harus mengenal fitur yang mendengarkan.
const AppEvents = (() => {
  const listeners = {}
  return {
    listen(type, fn) {
      ;(listeners[type] = listeners[type] || []).push(fn)
    },
    emit(type, detail) {
      ;(listeners[type] || []).forEach((fn) => fn(detail))
    },
  }
})()

// Slot: tempat di tampilan yang bisa diisi modul lain (misalnya status server di header).
const AppSlots = (() => {
  const slots = {}
  return {
    add(name, fn) {
      ;(slots[name] = slots[name] || []).push(fn)
    },
    render(name, ...args) {
      return (slots[name] || []).map((fn) => fn(...args)).join('')
    },
  }
})()
