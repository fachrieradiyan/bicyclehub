# Bicycle Hub - REST API Backend

Backend REST API untuk aplikasi jual beli sepeda bekas menggunakan Node.js, Express.js, dan MySQL.

## 📋 Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur Database](#struktur-database)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [API Endpoints](#api-endpoints)
- [Alur Proses](#alur-proses)

## ✨ Fitur

- **Autentikasi & Autorisasi**
  - Register dan Login dengan JWT
  - Role-based access control (Pembeli, Penjual, Admin)
  
- **Manajemen Sepeda**
  - CRUD sepeda dengan upload foto
  - Filter berdasarkan kategori
  - Pencarian berdasarkan nama
  
- **Sistem Pemesanan**
  - Pembeli dapat memesan sepeda
  - Penjual konfirmasi pesanan
  - Tracking status pesanan
  
- **Sistem Pembayaran**
  - Upload bukti pembayaran
  - Verifikasi pembayaran oleh admin
  - Penyelesaian transaksi

## 🛠 Teknologi

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload
- **dotenv** - Environment variables

## 🗄 Struktur Database

### Tabel `users`
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20) NOT NULL,
  alamat TEXT NOT NULL,
  role ENUM('pembeli', 'penjual', 'admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel `categories`
```sql
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama_kategori VARCHAR(50) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel `bicycles`
```sql
CREATE TABLE bicycles (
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
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);
```

### Tabel `orders`
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  bicycle_id INT NOT NULL,
  buyer_id INT NOT NULL,
  total_harga DECIMAL(10,2) NOT NULL,
  status_pesanan ENUM('menunggu_konfirmasi_penjual', 'menunggu_pembayaran', 
                      'menunggu_verifikasi_admin', 'diproses_dikirim', 'selesai') 
                      DEFAULT 'menunggu_konfirmasi_penjual',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bicycle_id) REFERENCES bicycles(id),
  FOREIGN KEY (buyer_id) REFERENCES users(id)
);
```

### Tabel `payments`
```sql
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  bukti_pembayaran VARCHAR(255) NOT NULL,
  status_pembayaran ENUM('pending', 'valid', 'ditolak') DEFAULT 'pending',
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
```

### Data Kategori Awal
```sql
INSERT INTO categories (nama_kategori, deskripsi) VALUES
('Roadbike', 'Sepeda balap dengan ban tipis untuk kecepatan tinggi'),
('Gravelbike', 'Sepeda serbaguna untuk jalan aspal dan tanah'),
('Fixed Gear', 'Sepeda dengan gear tetap tanpa rem'),
('BMX', 'Sepeda kecil untuk akrobat dan freestyle'),
('Mountain Bike', 'Sepeda gunung dengan suspensi untuk medan off-road'),
('Folding Bike', 'Sepeda lipat yang mudah dibawa dan disimpan');
```

## 📦 Instalasi

1. Clone repository ini
```bash
git clone <repository-url>
cd backend-bicycle
```

2. Install dependencies
```bash
npm install
```

3. Buat file `.env` dari `.env.example`
```bash
cp .env.example .env
```

4. Edit file `.env` dengan konfigurasi database Anda

## ⚙️ Konfigurasi

Edit file `.env`:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration (Aiven MySQL)
DB_HOST=your-mysql-host.aivencloud.com
DB_PORT=3306
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_NAME=bicycle_hub

# JWT Secret
JWT_SECRET=your-very-secret-jwt-key-change-this-in-production

# SSL Configuration (Optional - set to true if using Aiven with SSL)
DB_SSL=false
```

## 🚀 Menjalankan Aplikasi

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## 📡 API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "nama": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "no_hp": "081234567890",
  "alamat": "Jl. Example No. 123",
  "role": "pembeli"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Categories

#### Get All Categories
```http
GET /api/categories
```

#### Get Category by ID
```http
GET /api/categories/:id
```

### Bicycles

#### Get All Bicycles (Public)
```http
GET /api/bicycles
GET /api/bicycles?search=roadbike
GET /api/bicycles?category_id=1
```

#### Get Bicycle Detail (Public)
```http
GET /api/bicycles/:id
```

#### Get Seller's Bicycles (Penjual only)
```http
GET /api/seller/bicycles
Authorization: Bearer <token>
```

#### Create Bicycle (Penjual only)
```http
POST /api/bicycles
Authorization: Bearer <token>
Content-Type: multipart/form-data

category_id: 1
nama_sepeda: "Roadbike Carbon"
deskripsi: "Sepeda roadbike full carbon"
harga: 5000000
kondisi: "bekas_baik"
foto_sepeda: <file>
```

#### Update Bicycle (Penjual owner only)
```http
PUT /api/bicycles/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data

nama_sepeda: "Roadbike Carbon Updated"
harga: 4500000
foto_sepeda: <file> (optional)
```

#### Delete Bicycle (Penjual owner only)
```http
DELETE /api/bicycles/:id
Authorization: Bearer <token>
```

### Orders

#### Create Order (Pembeli only)
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "bicycle_id": 1
}
```

#### Get Buyer's Orders (Pembeli only)
```http
GET /api/orders/buyer
Authorization: Bearer <token>
```

#### Get Seller's Orders (Penjual only)
```http
GET /api/orders/seller
Authorization: Bearer <token>
```

#### Confirm Order (Penjual only)
```http
PUT /api/orders/:id/confirm
Authorization: Bearer <token>
```

#### Complete Order (Pembeli only)
```http
PUT /api/orders/:id/complete
Authorization: Bearer <token>
```

### Payments

#### Upload Payment Proof (Pembeli only)
```http
POST /api/payments
Authorization: Bearer <token>
Content-Type: multipart/form-data

order_id: 1
bukti_pembayaran: <file>
```

#### Get All Payments (Admin only)
```http
GET /api/admin/payments
Authorization: Bearer <token>
```

#### Verify Payment (Admin only)
```http
PUT /api/admin/payments/:id/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "valid"
}
```

## 🔄 Alur Proses

### Alur Transaksi Normal

1. **Pembeli** memesan sepeda → Status: `menunggu_konfirmasi_penjual`
2. **Penjual** konfirmasi pesanan → Status: `menunggu_pembayaran` | Stok: `dipesan`
3. **Pembeli** upload bukti pembayaran → Status: `menunggu_verifikasi_admin`
4. **Admin** verifikasi pembayaran → Status: `diproses_dikirim`
5. **Pembeli** konfirmasi penerimaan → Status: `selesai` | Stok: `terjual`

### Status Pesanan

- `menunggu_konfirmasi_penjual` - Pesanan baru dibuat, menunggu penjual
- `menunggu_pembayaran` - Penjual sudah konfirmasi, pembeli harus bayar
- `menunggu_verifikasi_admin` - Bukti pembayaran sudah diupload, menunggu admin
- `diproses_dikirim` - Pembayaran valid, pesanan diproses
- `selesai` - Transaksi selesai

### Status Stok Sepeda

- `tersedia` - Sepeda bisa dipesan
- `dipesan` - Sedang dalam proses transaksi
- `terjual` - Sudah terjual

### Role & Akses

- **Pembeli**: Memesan sepeda, upload pembayaran, selesaikan transaksi
- **Penjual**: Kelola sepeda, konfirmasi pesanan
- **Admin**: Verifikasi pembayaran

## 📝 Catatan

- Semua endpoint yang memerlukan autentikasi harus menyertakan header `Authorization: Bearer <token>`
- File upload maksimal 5MB
- Format gambar yang diterima: JPG, JPEG, PNG
- Password minimal 6 karakter
- Email harus unik dalam sistem

## 📄 License

MIT License
