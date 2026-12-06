-- ===================================================
-- SEED DATA FOR BICYCLE HUB
-- Data dummy untuk testing (1 penjual + beberapa sepeda)
-- ===================================================

-- 1. Insert akun PENJUAL
-- Password: "password123" (sudah di-hash dengan bcrypt)
INSERT INTO users (nama, email, password, no_hp, alamat, role, created_at) VALUES
('Toko Sepeda Jaya', 'penjual@bicyclehub.com', '$2a$10$8K1p/sWEHxWXQXKqJqY3dO5YGqEqBwJqXt9BpYCp0CqJqZ9KQZ1Qm', '081234567890', 'Jl. Raya Sepeda No. 123, Jakarta Selatan', 'penjual', NOW());

-- Get seller_id (asumsi ID = 1, sesuaikan jika berbeda)
SET @seller_id = LAST_INSERT_ID();

-- 2. Insert beberapa sepeda (berbagai kategori)
INSERT INTO bicycles (category_id, seller_id, nama_sepeda, deskripsi, harga, kondisi, foto_sepeda, status_stok, created_at) VALUES
-- Roadbike (category_id = 1)
(1, @seller_id, 'Polygon Strattos S7', 'Roadbike carbon frame dengan groupset Shimano 105. Kondisi sangat terawat, baru pakai 6 bulan. Full carbon frame, ringan dan aerodinamis. Cocok untuk touring dan race.', 8500000, 'bekas_baik', 'uploads/roadbike-1.jpg', 'tersedia', NOW()),

(1, @seller_id, 'Giant TCR Advanced', 'Roadbike Giant TCR dengan full carbon frame. Shimano Ultegra groupset. Kondisi mulus, semua komponen original. Sudah upgrade wheelset carbon.', 12500000, 'bekas_baik', 'uploads/roadbike-2.jpg', 'tersedia', NOW()),

-- Gravelbike (category_id = 2)
(2, @seller_id, 'Polygon Bend RV', 'Gravel bike serbaguna untuk adventure. Ban lebar 700x40c, bisa dipakai di aspal dan tanah. Shimano GRX groupset. Cocok untuk bikepacking.', 9500000, 'bekas_baik', 'uploads/gravel-1.jpg', 'tersedia', NOW()),

-- Mountain Bike (category_id = 5)
(5, @seller_id, 'Thrill Vanquish 3.0', 'MTB full suspension dengan travel 120mm. Shimano Deore 12 speed. Ban 27.5 inch. Cocok untuk trail dan XC. Service rutin, kondisi prima.', 7500000, 'bekas_baik', 'uploads/mtb-1.jpg', 'tersedia', NOW()),

(5, @seller_id, 'Polygon Xtrada 6', 'Hardtail MTB 29 inch dengan Shimano Alivio groupset. Fork suspensi 100mm travel. Cocok untuk pemula dan trail ringan. Kondisi sangat baik.', 4500000, 'bekas_baik', 'uploads/mtb-2.jpg', 'tersedia', NOW()),

-- Fixed Gear (category_id = 3)
(3, @seller_id, 'Fixed Gear Custom Build', 'Sepeda fixie custom dengan frame steel chromoly. Flip-flop hub bisa freewheel dan fixed. Warna hitam matte, minimalis dan stylish. Cocok untuk urban cycling.', 3500000, 'bekas_baik', 'uploads/fixie-1.jpg', 'tersedia', NOW()),

-- Folding Bike (category_id = 6)
(6, @seller_id, 'Polygon Urbano 3', 'Sepeda lipat 20 inch dengan 8 speed Shimano. Mudah dilipat dan dibawa. Cocok untuk commuting dan mudah disimpan. Kondisi terawat.', 3200000, 'bekas_baik', 'uploads/folding-1.jpg', 'tersedia', NOW()),

(6, @seller_id, 'Dahon Boardwalk D7', 'Folding bike premium dari Dahon dengan 7 speed. Ringan dan compact. Frame aluminium. Sangat cocok untuk dibawa ke kantor atau ke dalam mobil.', 4800000, 'bekas_baik', 'uploads/folding-2.jpg', 'tersedia', NOW()),

-- BMX (category_id = 4)
(4, @seller_id, 'BMX Freestyle 20 inch', 'BMX untuk freestyle dan street. Frame chromoly kuat, pegs 4 buah. Cocok untuk belajar trick dan jumping. Kondisi siap pakai.', 2500000, 'bekas_baik', 'uploads/bmx-1.jpg', 'tersedia', NOW()),

-- Roadbike Budget
(1, @seller_id, 'Roadbike Entry Level', 'Roadbike untuk pemula dengan harga terjangkau. Shimano Claris 8 speed. Frame alloy. Cocok untuk mulai belajar cycling. Kondisi baik dan siap pakai.', 4200000, 'bekas_baik', 'uploads/roadbike-3.jpg', 'tersedia', NOW());

-- ===================================================
-- NOTES:
-- - Password untuk akun penjual: "password123"
-- - Email: penjual@bicyclehub.com
-- - Semua sepeda dalam status "tersedia"
-- - Harga dalam Rupiah
-- - Foto dummy (path uploads/xxx.jpg)
-- ===================================================
