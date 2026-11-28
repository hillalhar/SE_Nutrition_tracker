/*
 * NutriTrack: substitusi bahan
 * Mencari bahan pengganti yang tersedia dengan profil gizi mirip.
 */
'use strict'

// Protein hewani dan nabati boleh saling menggantikan
const familyOf = (category) =>
  category === 'protein-hewani' || category === 'protein-nabati' ? 'protein' : category

// Jarak profil gizi per 100 g. Makin kecil makin mirip.
function distance(a, b) {
  const dp = (a.protein - b.protein) / 10
  const dc = (a.carbs - b.carbs) / 20
  const df = (a.fat - b.fat) / 10
  const sameCategory = a.category === b.category ? 0 : 0.6
  const pricePenalty = b.price > a.price ? (b.price - a.price) / a.price / 4 : 0
  return Math.sqrt(dp * dp + dc * dc + df * df) + sameCategory + pricePenalty
}

function reasonFor(original, sub) {
  const bits = []
  if (familyOf(original.category) === 'protein') {
    bits.push(`protein ${fmt(sub.protein, 1)} g vs ${fmt(original.protein, 1)} g`)
  } else {
    bits.push(`${fmt(sub.kcal)} kkal vs ${fmt(original.kcal)} kkal`)
  }
  const diff = sub.price - original.price
  if (Math.abs(diff) >= 100) {
    bits.push(diff < 0 ? `lebih murah ${formatRp(-diff)}` : `lebih mahal ${formatRp(diff)}`)
  } else {
    bits.push('harga mirip')
  }
  return bits.join(', ') + ' per 100 ' + (sub.unit || 'g')
}

/**
 * Cari bahan pengganti yang tersedia untuk bahan yang stoknya kosong.
 * @param {object} food bahan asli
 * @param {object[]} foods semua bahan (dengan properti available)
 */
function findSubstitutes(food, foods, limit = 3) {
  const family = familyOf(food.category)
  return foods
    .filter((f) => f.id !== food.id && f.available !== false && familyOf(f.category) === family)
    .map((f) => ({ food: f, score: distance(food, f) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ food: f }) => ({ food: f, reason: reasonFor(food, f) }))
}
