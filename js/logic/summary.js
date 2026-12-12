/*
 * NutriTrack: ringkasan mingguan
 * Rata-rata gizi 7 hari, hari paling konsisten, saran, dan pengeluaran per bahan.
 * Lapisan logika: hanya menerima data lewat parameter dan mengembalikan hasil hitungan.
 */
'use strict'

// logs: { 'YYYY-MM-DD': [entri] }; from: tanggal terakhir yang dihitung (default hari ini)
function weeklySummary({ logs, foodById, targets, from = new Date() }) {
  const week = lastNDays(7, from).map((key) => {
    const entries = logs[key] || []
    return { key, logged: entries.length > 0, ...sumNutrients(entries, foodById) }
  })
  const logged = week.filter((d) => d.logged)
  if (!logged.length) return { week, logged, empty: true }

  const avg = (k) => logged.reduce((s, d) => s + d[k], 0) / logged.length
  const avgKcal = avg('kcal')
  const avgProtein = avg('protein')
  const byGap = [...logged].sort((a, b) => Math.abs(a.kcal - targets.kcal) - Math.abs(b.kcal - targets.kcal))
  return {
    week,
    logged,
    empty: false,
    avgKcal,
    avgProtein,
    onTarget: logged.filter((d) => statusOf(d.kcal, targets.kcal) === 'pas').length,
    best: byGap[0],
    worst: byGap[byGap.length - 1],
    chartMax: Math.max(targets.kcal * 1.3, ...week.map((d) => d.kcal)),
    advice: weeklyAdvice(avgKcal, avgProtein, targets),
  }
}

function weeklyAdvice(avgKcal, avgProtein, targets) {
  const gap = avgKcal - targets.kcal
  let advice
  if (Math.abs(gap) <= targets.kcal * 0.1) advice = 'Rata-rata kalorimu sudah sesuai target. Pertahankan pola ini minggu depan.'
  else if (gap < 0) advice = `Rata-rata kamu ${fmt(-gap)} kkal di bawah target. Tambah satu porsi karbohidrat atau camilan tiap hari.`
  else advice = `Rata-rata kamu ${fmt(gap)} kkal di atas target. Kurangi porsi nasi atau gorengan sedikit tiap makan.`
  if (avgProtein < targets.protein * 0.9) advice += ` Protein rata-rata juga masih kurang ${fmt(targets.protein - avgProtein)} g per hari.`
  return advice
}

// Bahan dengan pengeluaran terbesar di bulan tertentu ('YYYY-MM')
function topSpending(logs, foodById, month = monthKey(), limit = 3) {
  const acc = {}
  for (const [key, entries] of Object.entries(logs)) {
    if (!key.startsWith(month)) continue
    for (const e of entries) {
      const f = foodById[e.foodId]
      if (!f) continue
      acc[f.id] = acc[f.id] || { food: f, cost: 0, count: 0 }
      acc[f.id].cost += nutrientsFor(f, e.grams).cost
      acc[f.id].count += 1
    }
  }
  return Object.values(acc).sort((a, b) => b.cost - a.cost).slice(0, limit)
}
