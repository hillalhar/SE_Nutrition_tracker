// Kamus alias Indonesia -> Inggris untuk mencari di USDA FoodData Central.
// Dibuat dan dicek manual (bukan terjemahan mesin), karena terjemahan mesin bisa salah:
// contohnya "tahu" bisa diterjemahkan menjadi "know", padahal maksudnya "tofu".
// Tambahkan entri baru di sini, lalu deploy ulang fungsi.
export const KAMUS = {
  // protein hewani
  'ayam': 'chicken', 'dada ayam': 'chicken breast', 'paha ayam': 'chicken thigh', 'hati ayam': 'chicken liver',
  'daging sapi': 'beef', 'sapi': 'beef', 'daging kambing': 'goat meat', 'kambing': 'goat', 'bebek': 'duck',
  'ikan': 'fish', 'ikan salmon': 'salmon', 'ikan tuna': 'tuna', 'udang': 'shrimp', 'cumi': 'squid', 'cumi-cumi': 'squid',
  'kepiting': 'crab', 'kerang': 'clam', 'telur': 'egg', 'telur ayam': 'egg', 'telur bebek': 'duck egg',
  // protein nabati
  'tahu': 'tofu', 'tempe': 'tempeh', 'kedelai': 'soybeans', 'kacang tanah': 'peanuts', 'kacang hijau': 'mung beans',
  'kacang merah': 'kidney beans', 'kacang almond': 'almonds', 'kacang mete': 'cashew', 'kacang polong': 'peas',
  // karbohidrat
  'nasi': 'rice', 'nasi putih': 'white rice', 'nasi merah': 'brown rice', 'beras': 'rice', 'jagung': 'corn',
  'kentang': 'potato', 'ubi': 'sweet potato', 'ubi jalar': 'sweet potato', 'singkong': 'cassava', 'talas': 'taro',
  'sagu': 'sago', 'roti': 'bread', 'roti gandum': 'whole wheat bread', 'gandum': 'wheat', 'oat': 'oats',
  'mi': 'noodles', 'mie': 'noodles', 'pasta': 'pasta', 'kuinoa': 'quinoa',
  // sayur
  'bayam': 'spinach', 'kangkung': 'water spinach', 'sawi': 'mustard greens', 'kubis': 'cabbage', 'kol': 'cabbage',
  'kubis keriting': 'kale', 'wortel': 'carrot', 'tomat': 'tomato', 'timun': 'cucumber', 'mentimun': 'cucumber',
  'terong': 'eggplant', 'buncis': 'green beans', 'brokoli': 'broccoli', 'labu': 'pumpkin', 'jamur': 'mushroom',
  'bawang merah': 'shallot', 'bawang putih': 'garlic', 'bawang bombay': 'onion', 'cabai': 'chili pepper', 'paprika': 'bell pepper',
  // buah
  'pisang': 'banana', 'apel': 'apple', 'jeruk': 'orange', 'mangga': 'mango', 'pepaya': 'papaya', 'semangka': 'watermelon',
  'nanas': 'pineapple', 'anggur': 'grapes', 'alpukat': 'avocado', 'stroberi': 'strawberries', 'kelapa': 'coconut', 'melon': 'melon',
  // susu & lemak
  'susu': 'milk', 'keju': 'cheese', 'yogurt': 'yogurt', 'mentega': 'butter', 'minyak': 'oil', 'minyak zaitun': 'olive oil',
  'madu': 'honey', 'gula': 'sugar',
  // kata sifat yang sering dipakai
  'ungu': 'purple', 'merah': 'red', 'hijau': 'green', 'kuning': 'yellow', 'putih': 'white',
  'rebus': 'boiled', 'goreng': 'fried', 'mentah': 'raw', 'kering': 'dry', 'segar': 'fresh',
}
