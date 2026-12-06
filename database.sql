-- ===================================================
-- DATABASE SETUP FOR BICYCLE HUB
-- Aplikasi Jual Beli Sepeda Bekas
-- ===================================================

-- Buat database (optional, jika belum ada)
-- CREATE DATABASE IF NOT EXISTS bicycle_hub;
-- USE bicycle_hub;

-- ===================================================
-- 1. TABEL USERS
-- ===================================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20) NOT NULL,
  alamat TEXT NOT NULL,
  role ENUM('pembeli', 'penjual', 'admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- 2. TABEL CATEGORIES
-- ===================================================
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama_kategori VARCHAR(50) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- 3. TABEL BICYCLES
-- ===================================================
CREATE TABLE IF NOT EXISTS bicycles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT NOT NULL,
  seller_id INT NOT NULL,
  nama_sepeda VARCHAR(100) NOT NULL,
  deskripsi TEXT NOT NULL,
  harga DECIMAL(10,2) NOT NULL,
  kondisi ENUM('baru', 'bekas_baik', 'bekas_rusak') NOT NULL,
  foto_sepeda VARCHAR(255) NOT NULL,
  status_stok ENUM('tersedia', 'dipesan', 'terjual') DEFAULT 'tersedia',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_category (category_id),
  INDEX idx_seller (seller_id),
  INDEX idx_status (status_stok),
  INDEX idx_nama (nama_sepeda)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- 4. TABEL ORDERS
-- ===================================================
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  bicycle_id INT NOT NULL,
  buyer_id INT NOT NULL,
  total_harga DECIMAL(10,2) NOT NULL,
  status_pesanan ENUM(
    'menunggu_konfirmasi_penjual', 
    'menunggu_pembayaran', 
    'menunggu_verifikasi_admin', 
    'diproses_dikirim', 
    'selesai'
  ) DEFAULT 'menunggu_konfirmasi_penjual',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bicycle_id) REFERENCES bicycles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_bicycle (bicycle_id),
  INDEX idx_buyer (buyer_id),
  INDEX idx_status (status_pesanan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- 5. TABEL PAYMENTS
-- ===================================================
CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  bukti_pembayaran VARCHAR(255) NOT NULL,
  status_pembayaran ENUM('pending', 'valid', 'ditolak') DEFAULT 'pending',
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_order (order_id),
  INDEX idx_status (status_pembayaran)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- DATA AWAL: CATEGORIES
-- ===================================================
INSERT INTO categories (nama_kategori, deskripsi) VALUES
('Roadbike', 'Sepeda balap dengan ban tipis untuk kecepatan tinggi di jalan aspal'),
('Gravelbike', 'Sepeda serbaguna untuk jalan aspal dan tanah, cocok untuk adventure'),
('Fixed Gear', 'Sepeda dengan gear tetap tanpa rem, populer untuk gaya urban'),
('BMX', 'Sepeda kecil untuk akrobat dan freestyle, cocok untuk trik dan racing'),
('Mountain Bike', 'Sepeda gunung dengan suspensi untuk medan off-road dan trail'),
('Folding Bike', 'Sepeda lipat yang mudah dibawa dan disimpan, ideal untuk komuter');

-- ===================================================
-- DATA AWAL: ADMIN USER (Optional)
-- Password: admin123 (hash bcrypt)
-- ===================================================
-- Uncomment baris di bawah jika ingin membuat user admin default
-- Password hash di bawah adalah untuk "admin123" dengan bcrypt salt rounds 10
-- INSERT INTO users (nama, email, password, no_hp, alamat, role) VALUES
-- ('Admin System', 'admin@bicyclehub.com', '$2a$10$8K1p/sWEHxWXQXKqJqY3dO5YGqEqBwJqXt9BpYCp0CqJqZ9KQZ1Qm', '081234567890', 'Kantor Bicycle Hub', 'admin');

-- ===================================================
-- VIEWS UNTUK KEMUDAHAN QUERY (Optional)
-- ===================================================

-- View untuk daftar sepeda lengkap dengan kategori dan penjual
CREATE OR REPLACE VIEW view_bicycles_detail AS
SELECT 
  b.id,
  b.nama_sepeda,
  b.deskripsi,
  b.harga,
  b.kondisi,
  b.foto_sepeda,
  b.status_stok,
  b.created_at,
  c.id as category_id,
  c.nama_kategori,
  c.deskripsi as deskripsi_kategori,
  u.id as seller_id,
  u.nama as nama_penjual,
  u.email as email_penjual,
  u.no_hp as no_hp_penjual,
  u.alamat as alamat_penjual
FROM bicycles b
JOIN categories c ON b.category_id = c.id
JOIN users u ON b.seller_id = u.id;

-- View untuk daftar pesanan lengkap
CREATE OR REPLACE VIEW view_orders_detail AS
SELECT 
  o.id as order_id,
  o.total_harga,
  o.status_pesanan,
  o.created_at as order_date,
  b.id as bicycle_id,
  b.nama_sepeda,
  b.foto_sepeda,
  b.kondisi,
  b.status_stok,
  c.nama_kategori,
  buyer.id as buyer_id,
  buyer.nama as nama_pembeli,
  buyer.email as email_pembeli,
  buyer.no_hp as no_hp_pembeli,
  buyer.alamat as alamat_pembeli,
  seller.id as seller_id,
  seller.nama as nama_penjual,
  seller.email as email_penjual,
  seller.no_hp as no_hp_penjual,
  seller.alamat as alamat_penjual,
  p.id as payment_id,
  p.bukti_pembayaran,
  p.status_pembayaran,
  p.uploaded_at,
  p.verified_at
FROM orders o
JOIN bicycles b ON o.bicycle_id = b.id
JOIN categories c ON b.category_id = c.id
JOIN users buyer ON o.buyer_id = buyer.id
JOIN users seller ON b.seller_id = seller.id
LEFT JOIN payments p ON o.id = p.order_id;

-- ===================================================
-- SELESAI
-- ===================================================
-- Database Bicycle Hub siap digunakan!
-- 
-- Langkah selanjutnya:
-- 1. Pastikan semua tabel sudah dibuat
-- 2. Data kategori sudah terisi
-- 3. Jalankan aplikasi Node.js dengan 'npm start'
-- 4. Register user pertama melalui API /api/auth/register
-- ===================================================
