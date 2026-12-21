/*
 * NutriTrack: aturan notifikasi
 * Menentukan notifikasi apa yang harus muncul sekarang (jam makan, target tercapai, kalori berlebih,
 * ringkasan harian). Lapisan logika: tidak mengirim notifikasi sendiri dan tidak menyimpan apa pun.
 */
'use strict'

// Hasil: [{ key, title, body }]. key dipakai pemanggil supaya tiap notifikasi hanya muncul sekali per hari.
function dueNotifications({ reminders, notify, totals, targets, hhmm }) {
  const due = []
  for (const r of reminders) {
    if (!r.enabled || r.time !== hhmm) continue
    due.push({
      key: `rem-${r.id}`,
      title: `Waktunya ${r.label.toLowerCase()}`,
      body: `Sisa target hari ini: ${fmt(Math.max(0, targets.kcal - totals.kcal))} kkal dan ${fmt(Math.max(0, targets.protein - totals.protein))} g protein.`,
    })
  }
  if (notify.targetAlert) {
    if (totals.kcal >= targets.kcal * 0.95 && totals.kcal <= targets.kcal * 1.1) {
      due.push({ key: 'target-kcal', title: 'Target kalori tercapai', body: `Kamu sudah makan ${fmt(totals.kcal)} dari ${fmt(targets.kcal)} kkal hari ini.` })
    }
    if (totals.protein >= targets.protein) {
      due.push({ key: 'target-protein', title: 'Target protein tercapai', body: `${fmt(totals.protein)} g protein sudah masuk hari ini.` })
    }
    if (totals.kcal > targets.kcal * 1.1) {
      due.push({ key: 'over-kcal', title: 'Kalori melebihi target', body: `Sudah ${fmt(totals.kcal - targets.kcal)} kkal di atas target hari ini.` })
    }
  }
  if (notify.summaryEnabled && notify.summaryTime === hhmm) {
    due.push({ key: 'summary', title: 'Ringkasan hari ini', body: dailyMessage(totals, targets) })
  }
  return due
}

function dailyMessage(totals, targets) {
  const parts = [`Hari ini ${fmt(totals.kcal)} dari ${fmt(targets.kcal)} kkal.`]
  const gap = targets.protein - totals.protein
  if (gap > 5) parts.push(`Protein kurang ${fmt(gap)} g.`)
  else parts.push('Target protein tercapai.')
  return parts.join(' ')
}
