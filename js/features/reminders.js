/*
 * NutriTrack: fitur pengingat & notifikasi
 * Pengingat jam makan, notifikasi target tercapai / kalori berlebih, ringkasan harian.
 */
'use strict'

function notificationPermission() {
  return 'Notification' in window ? Notification.permission : 'unsupported'
}

async function requestPermission() {
  if (!('Notification' in window)) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

function sendNotification(title, body) {
  if (notificationPermission() !== 'granted') return
  try {
    new Notification(title, { body })
  } catch {
    /* abaikan */
  }
}

const NOTIFY_STATE_KEY = 'nt_notify_state'

function readNotifyState(day) {
  const s = load(NOTIFY_STATE_KEY, null)
  return s && s.day === day ? s : { day, fired: [] }
}

// Dicek tiap 20 detik dan setiap kali data berubah. Aturannya ada di js/logic/notify.js;
// di sini hanya dicatat mana yang sudah muncul hari ini supaya tidak berulang.
function runChecks() {
  if (!state.profile) return
  const { targets, todayTotals: totals } = getContext()
  const notifyState = readNotifyState(todayKey())
  const due = dueNotifications({ reminders: state.reminders, notify: state.notify, totals, targets, hhmm: nowHHMM() })
  for (const n of due) {
    if (notifyState.fired.includes(n.key)) continue
    notifyState.fired.push(n.key)
    save(NOTIFY_STATE_KEY, notifyState)
    sendNotification(n.title, n.body)
    pushToast(n.title, n.body)
  }
}

const PERMISSION_TEXT = {
  granted: 'Notifikasi browser aktif.',
  denied: 'Notifikasi diblokir browser. Izinkan lewat pengaturan situs di browser, lalu muat ulang halaman.',
  default: 'Izinkan notifikasi supaya pengingat muncul walau kamu sedang di tab lain.',
  unsupported: 'Browser ini tidak mendukung notifikasi. Pengingat tetap muncul di dalam aplikasi.',
}

function viewReminders() {
  const n = state.notify
  return `
  <div class="stack">
    <section class="panel">
      <div class="panel-head"><h2>Izin notifikasi</h2></div>
      <p>${PERMISSION_TEXT[ui.permission]}</p>
      <div class="actions">
        ${ui.permission === 'default' ? '<button class="btn primary" data-action="notif-request">Izinkan notifikasi</button>' : ''}
        <button class="btn" data-action="notif-test">Kirim tes</button>
      </div>
      <p class="fineprint">Pengingat berjalan selama aplikasi terbuka di browser (boleh di tab lain).</p>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>Jadwal makan</h2>
        <button class="btn" data-action="rem-add">Tambah pengingat</button>
      </div>
      <ul class="rows">
        ${state.reminders.map((r) => `
          <li class="reminder-row">
            <input class="plain-input" maxlength="40" value="${esc(r.label)}" data-change="rem-label" data-id="${r.id}" aria-label="Nama pengingat">
            <input type="time" value="${r.time}" data-change="rem-time" data-id="${r.id}" aria-label="Jam ${esc(r.label)}">
            <button class="toggle${r.enabled ? ' is-on' : ''}" role="switch" aria-checked="${r.enabled}" data-action="rem-toggle" data-id="${r.id}">${r.enabled ? 'Aktif' : 'Mati'}</button>
            <button class="icon-btn" data-action="rem-remove" data-id="${r.id}" aria-label="Hapus pengingat ${esc(r.label)}">×</button>
          </li>`).join('')}
        ${state.reminders.length ? '' : '<li class="empty">Belum ada pengingat. Tambahkan jam makan yang biasa kamu lewatkan.</li>'}
      </ul>
    </section>

    <section class="panel">
      <h2>Status nutrisi</h2>
      <label class="check">
        <input type="checkbox" ${n.targetAlert ? 'checked' : ''} data-change="notify-target">
        Beri tahu saat target kalori atau protein tercapai, dan saat kalori berlebih
      </label>
      <div class="check-row">
        <label class="check">
          <input type="checkbox" ${n.summaryEnabled ? 'checked' : ''} data-change="notify-summary">
          Kirim ringkasan harian jam
        </label>
        <input type="time" value="${n.summaryTime}" ${n.summaryEnabled ? '' : 'disabled'} data-change="notify-summary-time" aria-label="Jam ringkasan harian">
      </div>
    </section>
  </div>`
}

function updateReminder(id, patch) {
  setState('reminders', state.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)))
}

ui.permission = notificationPermission()

App.registerTab({ id: 'pengingat', label: 'Pengingat', order: 6, view: viewReminders })
App.onTick(runChecks)

App.on('click', {
  'notif-request': () => {
    requestPermission().then((p) => {
      ui.permission = p
      render()
    })
  },
  'notif-test': () => {
    sendNotification('Tes pengingat NutriTrack', 'Notifikasi berjalan dengan baik.')
    pushToast('Tes pengingat NutriTrack', 'Notifikasi berjalan dengan baik.')
  },
  'rem-add': () => setState('reminders', [...state.reminders, { id: uid(), label: 'Camilan', time: '16:00', enabled: true }]),
  'rem-toggle': (el) => {
    const r = state.reminders.find((x) => x.id === el.dataset.id)
    updateReminder(el.dataset.id, { enabled: !r.enabled })
  },
  'rem-remove': (el) => setState('reminders', state.reminders.filter((r) => r.id !== el.dataset.id)),
})

App.on('change', {
  'rem-label': (el) => updateReminder(el.dataset.id, { label: el.value.trim().slice(0, 40) || 'Pengingat' }),
  'rem-time': (el) => {
    if (el.value) updateReminder(el.dataset.id, { time: el.value })
  },
  'notify-target': (el) => setState('notify', { ...state.notify, targetAlert: el.checked }),
  'notify-summary': (el) => setState('notify', { ...state.notify, summaryEnabled: el.checked }),
  'notify-summary-time': (el) => {
    if (el.value) setState('notify', { ...state.notify, summaryTime: el.value })
  },
})
