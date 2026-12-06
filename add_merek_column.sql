-- Tambah kolom merek ke tabel bicycles
ALTER TABLE bicycles ADD COLUMN merek VARCHAR(50) NOT NULL AFTER category_id;

-- Update bicycles yang sudah ada dengan merek
UPDATE bicycles SET merek = 'Polygon' WHERE nama_sepeda LIKE '%Polygon%';
UPDATE bicycles SET merek = 'Giant' WHERE nama_sepeda LIKE '%Giant%';
UPDATE bicycles SET merek = 'Thrill' WHERE nama_sepeda LIKE '%Thrill%';
UPDATE bicycles SET merek = 'Dahon' WHERE nama_sepeda LIKE '%Dahon%';
UPDATE bicycles SET merek = 'Custom' WHERE nama_sepeda LIKE '%Custom%';
UPDATE bicycles SET merek = 'Generic' WHERE merek IS NULL OR merek = '';
