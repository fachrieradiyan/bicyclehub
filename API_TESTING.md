# API Testing Guide - Bicycle Hub

Panduan lengkap untuk testing REST API Bicycle Hub menggunakan tools seperti Postman, Thunder Client, atau cURL.

## 📋 Daftar Isi

1. [Setup Environment](#setup-environment)
2. [Testing Authentication](#testing-authentication)
3. [Testing Categories](#testing-categories)
4. [Testing Bicycles](#testing-bicycles)
5. [Testing Orders](#testing-orders)
6. [Testing Payments](#testing-payments)

---

## Setup Environment

### Base URL
```
http://localhost:3000
```

### Environment Variables (Postman/Thunder Client)
```
BASE_URL = http://localhost:3000
TOKEN_PEMBELI = (akan diisi setelah login pembeli)
TOKEN_PENJUAL = (akan diisi setelah login penjual)
TOKEN_ADMIN = (akan diisi setelah login admin)
```

---

## 1. Testing Authentication

### 1.1 Register Pembeli

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "nama": "Budi Pembeli",
  "email": "budi@gmail.com",
  "password": "password123",
  "no_hp": "081234567890",
  "alamat": "Jl. Sudirman No. 123, Jakarta",
  "role": "pembeli"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Budi Pembeli",
    "email": "budi@gmail.com",
    "no_hp": "081234567890",
    "alamat": "Jl. Sudirman No. 123, Jakarta",
    "role": "pembeli"
  }
}
```

### 1.2 Register Penjual

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "nama": "Andi Penjual",
  "email": "andi@gmail.com",
  "password": "password123",
  "no_hp": "081234567891",
  "alamat": "Jl. Thamrin No. 456, Jakarta",
  "role": "penjual"
}
```

### 1.3 Register Admin

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "nama": "Admin System",
  "email": "admin@bicyclehub.com",
  "password": "admin123",
  "no_hp": "081234567892",
  "alamat": "Kantor Bicycle Hub",
  "role": "admin"
}
```

**Note:** Untuk production, sebaiknya role admin tidak bisa didaftarkan melalui API public. Tambahkan validasi khusus atau buat manual di database.

### 1.4 Login Pembeli

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "budi@gmail.com",
  "password": "password123"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "nama": "Budi Pembeli",
      "email": "budi@gmail.com",
      "no_hp": "081234567890",
      "alamat": "Jl. Sudirman No. 123, Jakarta",
      "role": "pembeli"
    }
  }
}
```

**Action:** Simpan token ke environment variable `TOKEN_PEMBELI`

### 1.5 Login Penjual

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "andi@gmail.com",
  "password": "password123"
}
```

**Action:** Simpan token ke `TOKEN_PENJUAL`

### 1.6 Login Admin

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "admin@bicyclehub.com",
  "password": "admin123"
}
```

**Action:** Simpan token ke `TOKEN_ADMIN`

---

## 2. Testing Categories

### 2.1 Get All Categories (Public)

**Endpoint:** `GET /api/categories`

**Headers:** None required (public endpoint)

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Data kategori berhasil diambil",
  "data": [
    {
      "id": 1,
      "nama_kategori": "Roadbike",
      "deskripsi": "Sepeda balap dengan ban tipis untuk kecepatan tinggi di jalan aspal",
      "created_at": "2024-01-01T00:00:00.000Z"
    },
    {
      "id": 2,
      "nama_kategori": "Gravelbike",
      "deskripsi": "Sepeda serbaguna untuk jalan aspal dan tanah, cocok untuk adventure",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2.2 Get Category by ID (Public)

**Endpoint:** `GET /api/categories/1`

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Data kategori berhasil diambil",
  "data": {
    "id": 1,
    "nama_kategori": "Roadbike",
    "deskripsi": "Sepeda balap dengan ban tipis untuk kecepatan tinggi di jalan aspal",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 3. Testing Bicycles

### 3.1 Create Bicycle (Penjual)

**Endpoint:** `POST /api/bicycles`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
Content-Type: multipart/form-data
```

**Form Data:**
```
category_id: 1
nama_sepeda: Roadbike Polygon Strattos S7
deskripsi: Roadbike carbon full set Shimano 105, kondisi terawat, baru pakai 6 bulan
harga: 8500000
kondisi: bekas_baik
foto_sepeda: [upload file gambar JPG/PNG]
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Sepeda berhasil ditambahkan",
  "data": {
    "id": 1,
    "category_id": 1,
    "seller_id": 2,
    "nama_sepeda": "Roadbike Polygon Strattos S7",
    "deskripsi": "Roadbike carbon full set Shimano 105, kondisi terawat, baru pakai 6 bulan",
    "harga": 8500000,
    "kondisi": "bekas_baik",
    "foto_sepeda": "uploads/roadbike-1234567890.jpg",
    "status_stok": "tersedia"
  }
}
```

### 3.2 Get All Bicycles (Public)

**Endpoint:** `GET /api/bicycles`

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Data sepeda berhasil diambil",
  "data": [
    {
      "id": 1,
      "nama_sepeda": "Roadbike Polygon Strattos S7",
      "deskripsi": "Roadbike carbon full set Shimano 105...",
      "harga": 8500000,
      "kondisi": "bekas_baik",
      "foto_sepeda": "uploads/roadbike-1234567890.jpg",
      "status_stok": "tersedia",
      "created_at": "2024-01-01T10:00:00.000Z",
      "category_id": 1,
      "nama_kategori": "Roadbike",
      "seller_id": 2,
      "nama_penjual": "Andi Penjual",
      "no_hp_penjual": "081234567891"
    }
  ]
}
```

### 3.3 Search Bicycles

**Endpoint:** `GET /api/bicycles?search=polygon`

### 3.4 Filter by Category

**Endpoint:** `GET /api/bicycles?category_id=1`

### 3.5 Get Bicycle Detail (Public)

**Endpoint:** `GET /api/bicycles/1`

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Detail sepeda berhasil diambil",
  "data": {
    "id": 1,
    "nama_sepeda": "Roadbike Polygon Strattos S7",
    "deskripsi": "Roadbike carbon full set Shimano 105...",
    "harga": 8500000,
    "kondisi": "bekas_baik",
    "foto_sepeda": "uploads/roadbike-1234567890.jpg",
    "status_stok": "tersedia",
    "created_at": "2024-01-01T10:00:00.000Z",
    "category_id": 1,
    "nama_kategori": "Roadbike",
    "deskripsi_kategori": "Sepeda balap dengan ban tipis...",
    "seller_id": 2,
    "nama_penjual": "Andi Penjual",
    "no_hp_penjual": "081234567891",
    "alamat_penjual": "Jl. Thamrin No. 456, Jakarta"
  }
}
```

### 3.6 Get Seller's Bicycles (Penjual)

**Endpoint:** `GET /api/seller/bicycles`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
```

### 3.7 Update Bicycle (Penjual)

**Endpoint:** `PUT /api/bicycles/1`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
Content-Type: multipart/form-data
```

**Form Data:**
```
nama_sepeda: Roadbike Polygon Strattos S7 (Updated)
harga: 7500000
foto_sepeda: [upload file baru - optional]
```

### 3.8 Delete Bicycle (Penjual)

**Endpoint:** `DELETE /api/bicycles/1`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
```

---

## 4. Testing Orders

### 4.1 Create Order (Pembeli)

**Endpoint:** `POST /api/orders`

**Headers:**
```
Authorization: Bearer {{TOKEN_PEMBELI}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "bicycle_id": 1
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Pesanan berhasil dibuat. Menunggu konfirmasi penjual.",
  "data": {
    "order_id": 1,
    "bicycle_id": 1,
    "buyer_id": 1,
    "total_harga": 8500000,
    "status_pesanan": "menunggu_konfirmasi_penjual"
  }
}
```

### 4.2 Get Buyer Orders (Pembeli)

**Endpoint:** `GET /api/orders/buyer`

**Headers:**
```
Authorization: Bearer {{TOKEN_PEMBELI}}
```

### 4.3 Get Seller Orders (Penjual)

**Endpoint:** `GET /api/orders/seller`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Data pesanan masuk berhasil diambil",
  "data": [
    {
      "order_id": 1,
      "total_harga": 8500000,
      "status_pesanan": "menunggu_konfirmasi_penjual",
      "order_created_at": "2024-01-01T12:00:00.000Z",
      "bicycle_id": 1,
      "nama_sepeda": "Roadbike Polygon Strattos S7",
      "foto_sepeda": "uploads/roadbike-1234567890.jpg",
      "kondisi": "bekas_baik",
      "status_stok": "tersedia",
      "nama_kategori": "Roadbike",
      "buyer_id": 1,
      "nama_pembeli": "Budi Pembeli",
      "no_hp_pembeli": "081234567890",
      "alamat_pembeli": "Jl. Sudirman No. 123, Jakarta",
      "payment_id": null,
      "bukti_pembayaran": null,
      "status_pembayaran": null,
      "verified_at": null
    }
  ]
}
```

### 4.4 Confirm Order (Penjual)

**Endpoint:** `PUT /api/orders/1/confirm`

**Headers:**
```
Authorization: Bearer {{TOKEN_PENJUAL}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Pesanan berhasil dikonfirmasi. Menunggu pembayaran dari pembeli."
}
```

**After this:**
- Order status: `menunggu_pembayaran`
- Bicycle status: `dipesan`

### 4.5 Complete Order (Pembeli)

**Endpoint:** `PUT /api/orders/1/complete`

**Headers:**
```
Authorization: Bearer {{TOKEN_PEMBELI}}
```

**Note:** Hanya bisa dilakukan setelah status `diproses_dikirim`

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Pesanan berhasil diselesaikan. Terima kasih atas transaksinya!"
}
```

**After this:**
- Order status: `selesai`
- Bicycle status: `terjual`

---

## 5. Testing Payments

### 5.1 Upload Payment Proof (Pembeli)

**Endpoint:** `POST /api/payments`

**Headers:**
```
Authorization: Bearer {{TOKEN_PEMBELI}}
Content-Type: multipart/form-data
```

**Form Data:**
```
order_id: 1
bukti_pembayaran: [upload file gambar JPG/PNG]
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Bukti pembayaran berhasil diupload. Menunggu verifikasi admin.",
  "data": {
    "order_id": 1,
    "bukti_pembayaran": "uploads/payment-1234567890.jpg",
    "status_pembayaran": "pending"
  }
}
```

**After this:**
- Order status: `menunggu_verifikasi_admin`
- Payment status: `pending`

### 5.2 Get All Payments (Admin)

**Endpoint:** `GET /api/admin/payments`

**Headers:**
```
Authorization: Bearer {{TOKEN_ADMIN}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Data pembayaran berhasil diambil",
  "data": [
    {
      "payment_id": 1,
      "bukti_pembayaran": "uploads/payment-1234567890.jpg",
      "status_pembayaran": "pending",
      "uploaded_at": "2024-01-01T13:00:00.000Z",
      "verified_at": null,
      "order_id": 1,
      "total_harga": 8500000,
      "status_pesanan": "menunggu_verifikasi_admin",
      "order_created_at": "2024-01-01T12:00:00.000Z",
      "bicycle_id": 1,
      "nama_sepeda": "Roadbike Polygon Strattos S7",
      "foto_sepeda": "uploads/roadbike-1234567890.jpg",
      "nama_kategori": "Roadbike",
      "nama_pembeli": "Budi Pembeli",
      "email_pembeli": "budi@gmail.com",
      "no_hp_pembeli": "081234567890",
      "nama_penjual": "Andi Penjual",
      "email_penjual": "andi@gmail.com",
      "no_hp_penjual": "081234567891"
    }
  ]
}
```

### 5.3 Verify Payment - Valid (Admin)

**Endpoint:** `PUT /api/admin/payments/1/verify`

**Headers:**
```
Authorization: Bearer {{TOKEN_ADMIN}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "valid"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Pembayaran berhasil diverifikasi. Pesanan akan diproses."
}
```

**After this:**
- Payment status: `valid`
- Order status: `diproses_dikirim`

### 5.4 Verify Payment - Reject (Admin)

**Endpoint:** `PUT /api/admin/payments/1/verify`

**Headers:**
```
Authorization: Bearer {{TOKEN_ADMIN}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "ditolak"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Pembayaran ditolak. Pembeli perlu mengupload ulang bukti pembayaran yang valid."
}
```

**After this:**
- Payment status: `ditolak`
- Order status: `menunggu_pembayaran`

---

## 🔄 Complete Transaction Flow

### Skenario Happy Path:

1. **Penjual** membuat produk sepeda ✅
2. **Pembeli** memesan sepeda → Status: `menunggu_konfirmasi_penjual`
3. **Penjual** konfirmasi pesanan → Status: `menunggu_pembayaran`, Stok: `dipesan`
4. **Pembeli** upload bukti pembayaran → Status: `menunggu_verifikasi_admin`
5. **Admin** verifikasi valid → Status: `diproses_dikirim`
6. **Pembeli** konfirmasi diterima → Status: `selesai`, Stok: `terjual`

### Test Flow di Postman:

```
1. POST /api/auth/register (penjual)
2. POST /api/auth/register (pembeli)
3. POST /api/auth/register (admin)
4. POST /api/auth/login (penjual) → save TOKEN_PENJUAL
5. POST /api/auth/login (pembeli) → save TOKEN_PEMBELI
6. POST /api/auth/login (admin) → save TOKEN_ADMIN
7. POST /api/bicycles (penjual)
8. GET /api/bicycles (public)
9. POST /api/orders (pembeli)
10. GET /api/orders/seller (penjual)
11. PUT /api/orders/1/confirm (penjual)
12. POST /api/payments (pembeli)
13. GET /api/admin/payments (admin)
14. PUT /api/admin/payments/1/verify (admin, status: valid)
15. PUT /api/orders/1/complete (pembeli)
```

---

## 🚨 Error Testing

### Test Invalid Token
```
Authorization: Bearer invalid_token_here
Expected: 401 Unauthorized
```

### Test Wrong Role
```
Pembeli mencoba akses endpoint penjual
Expected: 403 Forbidden
```

### Test Missing Fields
```
POST /api/auth/register without nama
Expected: 400 Bad Request
```

### Test Non-existent Resource
```
GET /api/bicycles/999
Expected: 404 Not Found
```

---

## 📝 Notes

- Semua endpoint protected memerlukan header `Authorization: Bearer <token>`
- Token valid selama 1 hari (24 jam)
- File upload maksimal 5MB
- Format gambar: JPG, JPEG, PNG
- Pastikan database sudah setup dengan menjalankan `database.sql`

Selamat testing! 🚀
