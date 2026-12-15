/*
 * NutriTrack: meal planner berbasis budget
 * Menyusun menu 7 hari dan daftar belanja sesuai target gizi, stok, dan budget.
 */
'use strict'

const WEEKDAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

/*
 * Mode rencana, dicoba berurutan sampai biaya muat di budget:
 *  normal  : variasi menu (rotasi 3 pilihan teratas), buah, susu untuk bulking
 *  hemat   : selalu pilih bahan paling murah per gizi
 *  minimal : hemat + sayur dikurangi, tanpa buah & susu, lemak hanya minyak
 */
const MODES = {
  normal: { pool: 3, veg: 200, fruit: 150, milk: true, fats: 2 },
  hemat: { pool: 1, veg: 200, fruit: 150, milk: true, fats: 2 },
  minimal: { pool: 1, veg: 100, fruit: 0, milk: false, fats: 1 },
}

const CAPS = { carb1: 700, carb2: 400, carb3: 300, hewani: 350, nabati: 250, fat1: 30, fat2: 50 }

const round = (g, step = 10) => Math.max(0, Math.round(g / step) * step)
const byCategory = (foods, cat) => foods.filter((f) => f.category === cat)
const leanness = (f) => (f.protein * 4) / Math.max(f.kcal, 1)

function pick(list, dayIndex, offset, pool) {
  if (!list.length) return null
  const n = Math.min(pool, list.length)
  return list[(dayIndex + offset) % n]
}

// Pilih bahan kedua yang group-nya beda dari bahan pertama
function pickSecond(list, first, dayIndex, pool) {
  const rest = list.filter((f) => !first || f.group !== first.group)
  return pick(rest, dayIndex, 0, pool)
}

function rankProteins(list, goal) {
  const lean = goal === 'cutting' || goal === 'diet'
  return list
    .filter((f) => leanness(f) >= 0.3)
    .map((f) => ({ f, score: (f.protein / f.price) * (lean ? leanness(f) * 2 : 1) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.f)
}

const rankBy = (list, fn) => [...list].sort((a, b) => fn(b) - fn(a))

function buildDay(dayIndex, ctx, modeName) {
  const { targets, goal, foods } = ctx
  const mode = MODES[modeName]

  const veg = pick(rankBy(byCategory(foods, 'sayur'), (f) => -f.price), dayIndex, 0, mode.pool)
  const fruit = mode.fruit ? pick(rankBy(byCategory(foods, 'buah'), (f) => -f.price), dayIndex, 0, mode.pool) : null
  const milk = mode.milk && goal === 'bulking'
    ? rankBy(byCategory(foods, 'susu'), (f) => f.kcal / f.price)[0] || null
    : null

  const carbs = rankBy(byCategory(foods, 'karbohidrat'), (f) => f.carbs / f.price)
  const c1 = pick(carbs, dayIndex, 0, mode.pool)
  const c2 = pickSecond(carbs, c1, dayIndex, mode.pool)
  // Karbohidrat ketiga (camilan) hanya dipakai kalau kalori masih kurang
  const c3 = carbs.find((f) => f !== c1 && f !== c2 && f.group !== c1?.group && f.group !== c2?.group) || null

  const hewani = rankProteins(byCategory(foods, 'protein-hewani'), goal)
  const nabati = rankProteins(byCategory(foods, 'protein-nabati'), goal)
  const h = pick(hewani, dayIndex, 0, mode.pool)
  const n = pick(nabati, dayIndex, 1, mode.pool)

  const fatsRanked = rankBy(byCategory(foods, 'lemak'), (f) => f.fat / f.price)
  const f1 = fatsRanked[0] || null
  const f2 = mode.fats > 1 ? fatsRanked[1] || null : null

  const fixed = []
  if (veg) fixed.push({ food: veg, grams: mode.veg })
  if (fruit) fixed.push({ food: fruit, grams: goal === 'bulking' ? 200 : mode.fruit })
  if (milk) fixed.push({ food: milk, grams: 250 })

  const g = { c1: 0, c2: 0, c3: 0, h: 0, n: 0, f1: 0, f2: 0 }
  const items = () => [
    ...fixed,
    c1 && { food: c1, grams: g.c1 },
    c2 && { food: c2, grams: g.c2 },
    c3 && { food: c3, grams: g.c3 },
    h && { food: h, grams: g.h },
    n && { food: n, grams: g.n },
    f1 && { food: f1, grams: g.f1 },
    f2 && { food: f2, grams: g.f2 },
  ].filter(Boolean)
  const totalsWithout = (...keys) => {
    const saved = keys.map((k) => g[k])
    keys.forEach((k) => (g[k] = 0))
    const t = sumItems(items())
    keys.forEach((k, i) => (g[k] = saved[i]))
    return t
  }

  // Beberapa iterasi karena tiap bahan menyumbang lebih dari satu makronutrien
  for (let iter = 0; iter < 4; iter++) {
    const carbNeed = Math.max(0, targets.carbs - totalsWithout('c1', 'c2').carbs)
    const s1 = c2 ? 0.7 : 1
    if (c1) g.c1 = Math.min(CAPS.carb1, ((carbNeed * s1) / c1.carbs) * 100)
    if (c2) g.c2 = Math.min(CAPS.carb2, ((carbNeed * (1 - s1)) / c2.carbs) * 100)

    const proteinNeed = Math.max(0, targets.protein - totalsWithout('h', 'n').protein)
    // Nabati ±40%, sisanya hewani (kalau porsi nabati mentok, hewani menutup kekurangan)
    if (n) g.n = Math.min(CAPS.nabati, ((proteinNeed * (h ? 0.4 : 1)) / n.protein) * 100)
    const fromN = n ? (g.n * n.protein) / 100 : 0
    if (h) g.h = Math.min(CAPS.hewani, (Math.max(0, proteinNeed - fromN) / h.protein) * 100)

    const fatNeed = Math.max(0, targets.fat - totalsWithout('f1', 'f2').fat)
    if (f1) g.f1 = Math.min(CAPS.fat1, (fatNeed / f1.fat) * 100)
    if (f2) g.f2 = Math.min(CAPS.fat2, ((fatNeed - (g.f1 * f1.fat) / 100) / f2.fat) * 100)
    if (g.f2 < 0) g.f2 = 0
  }

  // Sesuaikan kalori lewat porsi karbohidrat
  let t = sumItems(items())
  if (t.kcal < targets.kcal * 0.95) {
    const fillers = [['c1', c1, CAPS.carb1], ['c2', c2, CAPS.carb2], ['f2', f2, CAPS.fat2], ['c3', c3, CAPS.carb3]]
    for (const [key, food, cap] of fillers) {
      if (!food) continue
      const gap = targets.kcal - sumItems(items()).kcal
      if (gap <= 0) break
      g[key] = Math.min(cap, g[key] + (gap / food.kcal) * 100)
    }
  } else if (t.kcal > targets.kcal * 1.08 && c1) {
    g.c1 = Math.max(0, g.c1 - ((t.kcal - targets.kcal) / c1.kcal) * 100)
  }

  g.c1 = round(g.c1); g.c2 = round(g.c2); g.c3 = round(g.c3); g.h = round(g.h); g.n = round(g.n)
  g.f1 = round(g.f1, 5); g.f2 = round(g.f2, 5)

  const finalItems = items().filter((it) => it.grams > 0)
  t = sumItems(finalItems)
  return { items: finalItems, totals: t, cost: t.cost }
}

function buildWeek(ctx, modeName, days) {
  const list = Array.from({ length: days }, (_, i) => ({
    name: WEEKDAYS[i % 7],
    ...buildDay(i, ctx, modeName),
  }))
  const weeklyCost = list.reduce((s, d) => s + d.cost, 0)
  return { days: list, weeklyCost, avgDailyCost: weeklyCost / days }
}

/**
 * Buat rencana makan 1 minggu sesuai target gizi, stok, dan budget bulanan.
 * @param {{targets, goal, foods, monthlyBudget, days?}} params
 */
function generatePlan({ targets, goal, foods, monthlyBudget, days = 7 }) {
  const available = foods.filter((f) => f.available !== false)
  const ctx = { targets, goal, foods: available }
  const dailyBudget = monthlyBudget / 30

  let modeName = 'normal'
  let week = buildWeek(ctx, modeName, days)
  for (const next of ['hemat', 'minimal']) {
    if (week.avgDailyCost <= dailyBudget) break
    modeName = next
    week = buildWeek(ctx, modeName, days)
  }

  const monthlyCost = week.avgDailyCost * 30
  const withinBudget = monthlyCost <= monthlyBudget
  const notes = []

  for (const [cat, label] of [['karbohidrat', 'karbohidrat'], ['sayur', 'sayur'], ['protein-hewani', 'protein hewani'], ['protein-nabati', 'protein nabati']]) {
    if (!byCategory(available, cat).length) notes.push(`Tidak ada ${label} yang tersedia, rencana disusun tanpa ${label}.`)
  }
  const avg = (k) => week.days.reduce((s, d) => s + d.totals[k], 0) / days
  if (avg('protein') < targets.protein * 0.9) notes.push('Protein belum mencapai target karena batas porsi wajar per hari. Pertimbangkan tambahan telur atau tempe sebagai camilan.')
  if (avg('kcal') < targets.kcal * 0.9) notes.push('Kalori belum mencapai target dengan porsi wajar. Tambah camilan padat kalori seperti pisang atau kacang.')
  if (modeName === 'hemat') notes.push('Budget terbatas, jadi rencana memakai bahan termurah per gizi dengan variasi lebih sedikit.')
  if (modeName === 'minimal') notes.push('Budget sangat terbatas: buah dan susu dihapus, sayur dikurangi.')
  if (!withinBudget) notes.push(`Butuh tambahan sekitar ${formatRp(monthlyCost - monthlyBudget)} per bulan untuk memenuhi target gizi.`)

  const shopping = {}
  for (const d of week.days) {
    for (const { food, grams } of d.items) {
      shopping[food.id] = shopping[food.id] || { food, grams: 0, cost: 0 }
      shopping[food.id].grams += grams
      shopping[food.id].cost += (food.price * grams) / 100
    }
  }
  const shoppingList = Object.values(shopping).sort((a, b) => b.cost - a.cost)

  return {
    mode: modeName,
    days: week.days,
    shoppingList,
    weeklyCost: week.weeklyCost,
    avgDailyCost: week.avgDailyCost,
    monthlyCost,
    dailyBudget,
    withinBudget,
    notes,
  }
}
