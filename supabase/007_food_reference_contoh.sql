-- NutriTrack tahap 17: DATA CONTOH daftar bahan acuan (25 bahan)
-- Nilai gizi per 100 g berupa PERKIRAAN untuk uji coba, BUKAN data resmi TKPI.
-- Untuk data resmi: impor TKPI dengan tools/csv-ke-sql.html. Data contoh bisa dihapus dengan:
--   delete from public.food_reference where source = 'CONTOH';
-- Jalankan setelah 006_food_reference.sql. Aman dijalankan ulang.

insert into public.food_reference (source, source_id, name_id, name_en, aliases, category, kcal, protein, carbs, fat)
values
  ('CONTOH', 'CTH-01', 'Ubi jalar ungu', 'Purple sweet potato', array['ubi ungu']::text[], 'karbohidrat', 123, 1.8, 27.9, 0.7),
  ('CONTOH', 'CTH-02', 'Ubi jalar kuning', 'Yellow sweet potato', array['ubi kuning']::text[], 'karbohidrat', 119, 1.6, 27.0, 0.5),
  ('CONTOH', 'CTH-03', 'Singkong', 'Cassava', array['ubi kayu', 'ketela pohon']::text[], 'karbohidrat', 154, 1.0, 36.8, 0.3),
  ('CONTOH', 'CTH-04', 'Talas', 'Taro', array['keladi']::text[], 'karbohidrat', 98, 1.9, 23.7, 0.2),
  ('CONTOH', 'CTH-05', 'Tepung sagu', 'Sago starch', array['sagu']::text[], 'karbohidrat', 355, 0.7, 87.0, 0.2),
  ('CONTOH', 'CTH-06', 'Papeda', 'Sago porridge', array['bubur sagu']::text[], 'karbohidrat', 72, 0.1, 18.0, 0.0),
  ('CONTOH', 'CTH-07', 'Jagung manis', 'Sweet corn', array['jagung']::text[], 'karbohidrat', 86, 3.3, 18.7, 1.4),
  ('CONTOH', 'CTH-08', 'Nasi jagung', 'Corn rice', '{}'::text[], 'karbohidrat', 122, 2.6, 26.0, 0.8),
  ('CONTOH', 'CTH-09', 'Ikan cakalang', 'Skipjack tuna', array['cakalang']::text[], 'protein-hewani', 131, 25.0, 0, 3.3),
  ('CONTOH', 'CTH-10', 'Ikan kembung', 'Indian mackerel', array['kembung']::text[], 'protein-hewani', 112, 21.3, 0, 3.0),
  ('CONTOH', 'CTH-11', 'Ikan bandeng', 'Milkfish', array['bandeng']::text[], 'protein-hewani', 129, 20.0, 0, 5.4),
  ('CONTOH', 'CTH-12', 'Ikan nila', 'Tilapia', array['nila']::text[], 'protein-hewani', 96, 20.1, 0, 1.7),
  ('CONTOH', 'CTH-13', 'Cumi-cumi', 'Squid', array['cumi']::text[], 'protein-hewani', 92, 15.6, 3.1, 1.4),
  ('CONTOH', 'CTH-14', 'Daging kambing', 'Goat meat', array['kambing']::text[], 'protein-hewani', 154, 16.6, 0, 9.2),
  ('CONTOH', 'CTH-15', 'Hati ayam', 'Chicken liver', '{}'::text[], 'protein-hewani', 119, 16.9, 0.7, 4.8),
  ('CONTOH', 'CTH-16', 'Oncom', 'Fermented peanut cake', '{}'::text[], 'protein-nabati', 187, 13.0, 22.6, 6.0),
  ('CONTOH', 'CTH-17', 'Kacang merah (kering)', 'Kidney beans, dry', array['kacang merah']::text[], 'protein-nabati', 337, 22.5, 61.3, 1.1),
  ('CONTOH', 'CTH-18', 'Daun singkong', 'Cassava leaves', '{}'::text[], 'sayur', 50, 6.8, 7.1, 1.2),
  ('CONTOH', 'CTH-19', 'Daun kelor', 'Moringa leaves', array['kelor']::text[], 'sayur', 92, 9.4, 8.3, 1.4),
  ('CONTOH', 'CTH-20', 'Labu siam', 'Chayote', '{}'::text[], 'sayur', 19, 0.8, 4.5, 0.1),
  ('CONTOH', 'CTH-21', 'Terong', 'Eggplant', array['terung']::text[], 'sayur', 25, 1.0, 5.9, 0.2),
  ('CONTOH', 'CTH-22', 'Pisang kepok', 'Saba banana', '{}'::text[], 'buah', 109, 1.2, 26.3, 0.4),
  ('CONTOH', 'CTH-23', 'Mangga', 'Mango', '{}'::text[], 'buah', 60, 0.8, 15.0, 0.4),
  ('CONTOH', 'CTH-24', 'Alpukat', 'Avocado', '{}'::text[], 'buah', 160, 2.0, 8.5, 14.7),
  ('CONTOH', 'CTH-25', 'Kelapa parut', 'Coconut meat', array['kelapa']::text[], 'lemak', 354, 3.3, 15.2, 33.5)
on conflict (source, source_id) do update set
  name_id = excluded.name_id, name_en = excluded.name_en, aliases = excluded.aliases, category = excluded.category,
  kcal = excluded.kcal, protein = excluded.protein, carbs = excluded.carbs, fat = excluded.fat, updated_at = now();
