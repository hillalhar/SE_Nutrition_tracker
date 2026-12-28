/*
 * NutriTrack: pencocokan nama yang tahan typo
 * Memakai kemiripan trigram (potongan 3 huruf), cara yang sama dengan ekstensi pg_trgm di PostgreSQL.
 * Contoh: "ubi jalr ungu" tetap mirip dengan "Ubi jalar ungu".
 * Lapisan logika: bisa diuji di test.html.
 */
'use strict'

// "ubi" -> {"  u", " ub", "ubi", "bi "} (setiap kata diberi spasi di depan & belakang, seperti pg_trgm)
function trigrams(text) {
  const set = new Set()
  for (const word of normalizeName(text).split(/[^a-z0-9]+/).filter(Boolean)) {
    const padded = `  ${word} `
    for (let i = 0; i < padded.length - 2; i++) set.add(padded.slice(i, i + 3))
  }
  return set
}

// Jumlah trigram yang sama dibagi jumlah trigram gabungan (0 = beda total, 1 = sama)
function trigramSimilarity(a, b) {
  const A = trigrams(a)
  const B = trigrams(b)
  if (!A.size || !B.size) return 0
  let same = 0
  A.forEach((t) => {
    if (B.has(t)) same += 1
  })
  return same / (A.size + B.size - same)
}

// Skor 0..1 seberapa cocok ketikan pengguna dengan sebuah nama
function matchScore(query, text) {
  const q = normalizeName(query)
  const t = normalizeName(text)
  if (!q || !t) return 0
  if (q === t) return 1
  const qWords = q.split(' ')
  const tWords = t.split(' ')
  // Semua kata yang diketik muncul sebagai awal kata di nama (misal "ubi ung" -> "ubi jalar ungu")
  if (qWords.every((w) => tWords.some((x) => x.startsWith(w)))) return Math.max(0.7, 0.9 - 0.02 * (tWords.length - qWords.length))
  return trigramSimilarity(q, t)
}

// Bahan yang namanya mirip (bukan sama persis) dengan nama baru: untuk peringatan "mungkin maksudmu..."
function findSimilarFoods(name, foods, min = 0.5) {
  const key = normalizeName(name)
  if (key.length < 3) return []
  return foods
    .filter((f) => normalizeName(f.name) !== key)
    .map((f) => ({ food: f, score: trigramSimilarity(key, f.name) }))
    .filter((x) => x.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}

// Sumber acuan resmi didahulukan dari USDA kalau skornya sama
const SOURCE_RANK = { TKPI: 0, CONTOH: 1, USDA: 2 }

// rows: baris tabel food_reference ({ name_id, name_en, aliases, source, ... })
function searchReference(query, rows, { limit = 5, min = 0.35 } = {}) {
  if (normalizeName(query).length < 2) return []
  return rows
    .map((row) => {
      const names = [row.name_id, row.name_en, ...(row.aliases || [])].filter(Boolean)
      return { row, score: Math.max(...names.map((n) => matchScore(query, n))) }
    })
    .filter((x) => x.score >= min)
    .sort((a, b) => b.score - a.score || (SOURCE_RANK[a.row.source] ?? 9) - (SOURCE_RANK[b.row.source] ?? 9) || a.row.name_id.localeCompare(b.row.name_id))
    .slice(0, limit)
}
