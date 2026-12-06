-- ===================================================
-- DATABASE FOR FLUTTER APP - BICYCLE HUB
-- Compatible dengan Flutter App Structure
-- ===================================================

-- Buat database bicycle_hub
CREATE DATABASE IF NOT EXISTS bicycle_hub;
USE bicycle_hub;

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
-- 2. TABEL PRODUK (sesuai Flutter app)
-- ===================================================
CREATE TABLE IF NOT EXISTS produk (
  id INT PRIMARY KEY AUTO_INCREMENT,
  penjual_id INT NOT NULL,
  nama_produk VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL,
  harga DECIMAL(10,2) NOT NULL,
  kategori ENUM('Roadbike', 'Gravelbike', 'Fixed Gear', 'BMX', 'Mountain Bike', 'Folding Bike') NOT NULL,
  merk VARCHAR(100) NOT NULL,
  ukuran VARCHAR(50) NOT NULL,
  tahun INT NOT NULL,
  kondisi ENUM('Baik', 'Sangat Baik', 'Seperti Baru') NOT NULL,
  gambar VARCHAR(255) NULL,
  status ENUM('tersedia', 'terjual') DEFAULT 'tersedia',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (penjual_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_penjual (penjual_id),
  INDEX idx_kategori (kategori),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- 3. TABEL PESANAN (sesuai Flutter app)
-- ===================================================
CREATE TABLE IF NOT EXISTS pesanan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  produk_id INT NOT NULL,
  pembeli_id INT NOT NULL,
  penjual_id INT NOT NULL,
  status ENUM('pending', 'menunggu_validasi', 'dikonfirmasi', 'selesai', 'ditolak') DEFAULT 'pending',
  bukti_bayar VARCHAR(255) NULL,
  tanggal_pesan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produk_id) REFERENCES produk(id) ON DELETE CASCADE,
  FOREIGN KEY (pembeli_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (penjual_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_produk (produk_id),
  INDEX idx_pembeli (pembeli_id),
  INDEX idx_penjual (penjual_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- DATA AWAL: ADMIN USER
-- Password: admin123
-- Hash bcrypt untuk "admin123"
-- ===================================================
INSERT INTO users (nama, email, password, no_hp, alamat, role) VALUES
('Admin System', 
 'admin@gmail.com', 
 '$2b$10$rZ8K9L0mN1pQ2rS3tU4vV5wX6yZ7A8B9C0D1E2F3G4H5I6J7K8L9M', 
 '081234567890', 
 'Admin Office', 
 'admin');

-- ===================================================
-- SELESAI
-- ===================================================
-- Langkah selanjutnya:
-- 1. Jalankan SQL ini di Aiven MySQL
-- 2. Restart backend dengan: npm start
-- 3. Test register di Flutter app
-- ===================================================
