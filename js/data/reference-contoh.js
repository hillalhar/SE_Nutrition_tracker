/*
 * NutriTrack: data contoh daftar bahan acuan
 * Dipakai selama tabel food_reference di Supabase belum diisi data TKPI resmi, atau saat offline.
 * Nilai gizi per 100 g berupa PERKIRAAN untuk uji coba, bukan data resmi TKPI.
 * Isi yang sama ada di supabase/007_food_reference_contoh.sql.
 */
'use strict'

const REFERENCE_SAMPLE = [
  {"source": "CONTOH", "source_id": "CTH-01", "name_id": "Ubi jalar ungu", "name_en": "Purple sweet potato", "aliases": ["ubi ungu"], "category": "karbohidrat", "kcal": 123, "protein": 1.8, "carbs": 27.9, "fat": 0.7},
  {"source": "CONTOH", "source_id": "CTH-02", "name_id": "Ubi jalar kuning", "name_en": "Yellow sweet potato", "aliases": ["ubi kuning"], "category": "karbohidrat", "kcal": 119, "protein": 1.6, "carbs": 27.0, "fat": 0.5},
  {"source": "CONTOH", "source_id": "CTH-03", "name_id": "Singkong", "name_en": "Cassava", "aliases": ["ubi kayu", "ketela pohon"], "category": "karbohidrat", "kcal": 154, "protein": 1.0, "carbs": 36.8, "fat": 0.3},
  {"source": "CONTOH", "source_id": "CTH-04", "name_id": "Talas", "name_en": "Taro", "aliases": ["keladi"], "category": "karbohidrat", "kcal": 98, "protein": 1.9, "carbs": 23.7, "fat": 0.2},
  {"source": "CONTOH", "source_id": "CTH-05", "name_id": "Tepung sagu", "name_en": "Sago starch", "aliases": ["sagu"], "category": "karbohidrat", "kcal": 355, "protein": 0.7, "carbs": 87.0, "fat": 0.2},
  {"source": "CONTOH", "source_id": "CTH-06", "name_id": "Papeda", "name_en": "Sago porridge", "aliases": ["bubur sagu"], "category": "karbohidrat", "kcal": 72, "protein": 0.1, "carbs": 18.0, "fat": 0.0},
  {"source": "CONTOH", "source_id": "CTH-07", "name_id": "Jagung manis", "name_en": "Sweet corn", "aliases": ["jagung"], "category": "karbohidrat", "kcal": 86, "protein": 3.3, "carbs": 18.7, "fat": 1.4},
  {"source": "CONTOH", "source_id": "CTH-08", "name_id": "Nasi jagung", "name_en": "Corn rice", "aliases": [], "category": "karbohidrat", "kcal": 122, "protein": 2.6, "carbs": 26.0, "fat": 0.8},
  {"source": "CONTOH", "source_id": "CTH-09", "name_id": "Ikan cakalang", "name_en": "Skipjack tuna", "aliases": ["cakalang"], "category": "protein-hewani", "kcal": 131, "protein": 25.0, "carbs": 0, "fat": 3.3},
  {"source": "CONTOH", "source_id": "CTH-10", "name_id": "Ikan kembung", "name_en": "Indian mackerel", "aliases": ["kembung"], "category": "protein-hewani", "kcal": 112, "protein": 21.3, "carbs": 0, "fat": 3.0},
  {"source": "CONTOH", "source_id": "CTH-11", "name_id": "Ikan bandeng", "name_en": "Milkfish", "aliases": ["bandeng"], "category": "protein-hewani", "kcal": 129, "protein": 20.0, "carbs": 0, "fat": 5.4},
  {"source": "CONTOH", "source_id": "CTH-12", "name_id": "Ikan nila", "name_en": "Tilapia", "aliases": ["nila"], "category": "protein-hewani", "kcal": 96, "protein": 20.1, "carbs": 0, "fat": 1.7},
  {"source": "CONTOH", "source_id": "CTH-13", "name_id": "Cumi-cumi", "name_en": "Squid", "aliases": ["cumi"], "category": "protein-hewani", "kcal": 92, "protein": 15.6, "carbs": 3.1, "fat": 1.4},
  {"source": "CONTOH", "source_id": "CTH-14", "name_id": "Daging kambing", "name_en": "Goat meat", "aliases": ["kambing"], "category": "protein-hewani", "kcal": 154, "protein": 16.6, "carbs": 0, "fat": 9.2},
  {"source": "CONTOH", "source_id": "CTH-15", "name_id": "Hati ayam", "name_en": "Chicken liver", "aliases": [], "category": "protein-hewani", "kcal": 119, "protein": 16.9, "carbs": 0.7, "fat": 4.8},
  {"source": "CONTOH", "source_id": "CTH-16", "name_id": "Oncom", "name_en": "Fermented peanut cake", "aliases": [], "category": "protein-nabati", "kcal": 187, "protein": 13.0, "carbs": 22.6, "fat": 6.0},
  {"source": "CONTOH", "source_id": "CTH-17", "name_id": "Kacang merah (kering)", "name_en": "Kidney beans, dry", "aliases": ["kacang merah"], "category": "protein-nabati", "kcal": 337, "protein": 22.5, "carbs": 61.3, "fat": 1.1},
  {"source": "CONTOH", "source_id": "CTH-18", "name_id": "Daun singkong", "name_en": "Cassava leaves", "aliases": [], "category": "sayur", "kcal": 50, "protein": 6.8, "carbs": 7.1, "fat": 1.2},
  {"source": "CONTOH", "source_id": "CTH-19", "name_id": "Daun kelor", "name_en": "Moringa leaves", "aliases": ["kelor"], "category": "sayur", "kcal": 92, "protein": 9.4, "carbs": 8.3, "fat": 1.4},
  {"source": "CONTOH", "source_id": "CTH-20", "name_id": "Labu siam", "name_en": "Chayote", "aliases": [], "category": "sayur", "kcal": 19, "protein": 0.8, "carbs": 4.5, "fat": 0.1},
  {"source": "CONTOH", "source_id": "CTH-21", "name_id": "Terong", "name_en": "Eggplant", "aliases": ["terung"], "category": "sayur", "kcal": 25, "protein": 1.0, "carbs": 5.9, "fat": 0.2},
  {"source": "CONTOH", "source_id": "CTH-22", "name_id": "Pisang kepok", "name_en": "Saba banana", "aliases": [], "category": "buah", "kcal": 109, "protein": 1.2, "carbs": 26.3, "fat": 0.4},
  {"source": "CONTOH", "source_id": "CTH-23", "name_id": "Mangga", "name_en": "Mango", "aliases": [], "category": "buah", "kcal": 60, "protein": 0.8, "carbs": 15.0, "fat": 0.4},
  {"source": "CONTOH", "source_id": "CTH-24", "name_id": "Alpukat", "name_en": "Avocado", "aliases": [], "category": "buah", "kcal": 160, "protein": 2.0, "carbs": 8.5, "fat": 14.7},
  {"source": "CONTOH", "source_id": "CTH-25", "name_id": "Kelapa parut", "name_en": "Coconut meat", "aliases": ["kelapa"], "category": "lemak", "kcal": 354, "protein": 3.3, "carbs": 15.2, "fat": 33.5},
]
