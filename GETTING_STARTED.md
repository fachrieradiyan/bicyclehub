# Getting Started - Bicycle Hub API

Panduan cepat untuk memulai development Bicycle Hub REST API.

## 🚀 Quick Start (5 Menit)

### 1. Clone & Install

```bash
# Clone repository
git clone <repository-url>
cd backend-bicycle

# Install dependencies
npm install
```

### 2. Setup Database

```bash
# Buat database MySQL
CREATE DATABASE bicycle_hub;

# Import schema
mysql -u root -p bicycle_hub < database.sql

# Atau via MySQL Workbench/phpMyAdmin, import file database.sql
```

### 3. Configure Environment

```bash
# Copy .env.example ke .env
cp .env.example .env

# Edit .env dengan text editor favorit Anda
nano .env
```

Minimal configuration untuk development:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=bicycle_hub

JWT_SECRET=development-secret-key

DB_SSL=false
```

### 4. Run Application

```bash
# Development mode (dengan auto-reload)
npm run dev

# Production mode
npm start
```

Aplikasi akan berjalan di: `http://localhost:3000`

### 5. Test API

Buka browser atau Postman:

```
GET http://localhost:3000
```

Response:

```json
{
  "success": true,
  "message": "Welcome to Bicycle Hub API",
  "version": "1.0.0",
  "endpoints": {
    "auth": "/api/auth",
    "categories": "/api/categories",
    "bicycles": "/api/bicycles",
    "orders": "/api/orders",
    "payments": "/api/payments"
  }
}
```

---

## 📁 Struktur Project

```
backend-bicycle/
├── config/
│   └── db.js                 # Database connection pool
├── middleware/
│   ├── authMiddleware.js     # JWT verification & role check
│   └── uploadMiddleware.js   # Multer file upload config
├── controllers/
│   ├── authController.js     # Register & login logic
│   ├── categoryController.js # Category CRUD
│   ├── bicycleController.js  # Bicycle CRUD
│   ├── orderController.js    # Order management
│   └── paymentController.js  # Payment verification
├── routes/
│   ├── authRoutes.js         # /api/auth endpoints
│   ├── categoryRoutes.js     # /api/categories endpoints
│   ├── bicycleRoutes.js      # /api/bicycles endpoints
│   ├── orderRoutes.js        # /api/orders endpoints
│   └── paymentRoutes.js      # /api/payments endpoints
├── uploads/                  # Uploaded files storage
├── server.js                 # Main application file
├── package.json              # Dependencies
├── .env                      # Environment variables (create this)
├── .env.example              # Environment template
├── database.sql              # Database schema
├── README.md                 # Main documentation
├── API_TESTING.md            # API testing guide
├── DEPLOYMENT.md             # Deployment guide
└── postman_collection.json   # Postman collection
```

---

## 🧪 Testing dengan Postman

### Import Collection

1. Buka Postman
2. File → Import
3. Pilih `postman_collection.json`
4. Collection akan muncul di sidebar

### Set Base URL

1. Klik collection "Bicycle Hub API"
2. Tab "Variables"
3. Set `BASE_URL` = `http://localhost:3000`

### Test Flow

1. **Register users**
   - Register Pembeli
   - Register Penjual
   - Register Admin

2. **Login** (token akan tersimpan otomatis)
   - Login Pembeli
   - Login Penjual
   - Login Admin

3. **Test endpoints**
   - Get Categories
   - Create Bicycle (Penjual)
   - Get All Bicycles
   - Create Order (Pembeli)
   - Confirm Order (Penjual)
   - Upload Payment (Pembeli)
   - Verify Payment (Admin)
   - Complete Order (Pembeli)

---

## 🔑 Role & Permissions

### Pembeli (Buyer)
- ✅ Melihat daftar sepeda
- ✅ Melihat detail sepeda
- ✅ Memesan sepeda
- ✅ Melihat pesanan sendiri
- ✅ Upload bukti pembayaran
- ✅ Menyelesaikan transaksi
- ❌ Tidak bisa akses fitur penjual/admin

### Penjual (Seller)
- ✅ Semua akses pembeli
- ✅ Menambah/edit/hapus sepeda
- ✅ Melihat sepeda sendiri
- ✅ Melihat pesanan masuk
- ✅ Konfirmasi pesanan
- ❌ Tidak bisa akses fitur admin

### Admin
- ✅ Melihat semua pembayaran
- ✅ Verifikasi/tolak pembayaran
- ❌ Tidak bisa akses fitur pembeli/penjual (kecuali API dimodifikasi)

---

## 📊 Database Schema

### Tables
1. **users** - Data user (pembeli, penjual, admin)
2. **categories** - Kategori sepeda (Roadbike, MTB, dll)
3. **bicycles** - Data sepeda untuk dijual
4. **orders** - Data pesanan
5. **payments** - Data pembayaran & bukti transfer

### Relationships
```
users (1) → (N) bicycles (seller_id)
users (1) → (N) orders (buyer_id)
categories (1) → (N) bicycles (category_id)
bicycles (1) → (N) orders (bicycle_id)
orders (1) → (1) payments (order_id)
```

---

## 🔄 Transaction Flow

### Complete Transaction Process

```
1. PENJUAL membuat produk sepeda
   POST /api/bicycles
   Status: tersedia

2. PEMBELI memesan sepeda
   POST /api/orders
   Order Status: menunggu_konfirmasi_penjual
   
3. PENJUAL konfirmasi pesanan
   PUT /api/orders/{id}/confirm
   Order Status: menunggu_pembayaran
   Bicycle Status: dipesan

4. PEMBELI upload bukti pembayaran
   POST /api/payments
   Order Status: menunggu_verifikasi_admin
   Payment Status: pending

5. ADMIN verifikasi pembayaran
   PUT /api/admin/payments/{id}/verify
   Order Status: diproses_dikirim
   Payment Status: valid

6. PEMBELI konfirmasi barang diterima
   PUT /api/orders/{id}/complete
   Order Status: selesai
   Bicycle Status: terjual
```

---

## 🛠 Development Tips

### Hot Reload dengan Nodemon

```bash
npm run dev
```

Aplikasi akan auto-restart saat ada perubahan file.

### Debug Mode

```bash
# Set debug environment
NODE_ENV=development npm start

# Check logs
tail -f logs/app.log  # (jika sudah setup logging)
```

### Test Database Connection

```javascript
// Test di Node.js REPL
const { pool } = require('./config/db');

pool.query('SELECT 1 + 1 AS result')
  .then(([rows]) => console.log('DB OK:', rows))
  .catch(err => console.error('DB Error:', err));
```

### Generate JWT Secret

```bash
# Menggunakan Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Atau menggunakan OpenSSL
openssl rand -hex 32
```

---

## 📝 Common Issues

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>

# Atau ganti port di .env
PORT=3001
```

### Database Connection Error

```
Error: ER_ACCESS_DENIED_ERROR
```

**Solution:**
- Pastikan username & password benar di `.env`
- Pastikan MySQL service running
- Cek firewall tidak blocking port 3306

### Upload Error

```
Error: ENOENT: no such file or directory, open 'uploads/...'
```

**Solution:**
```bash
mkdir uploads
chmod 755 uploads
```

### JWT Token Invalid

```json
{
  "success": false,
  "message": "Token tidak valid."
}
```

**Solution:**
- Login ulang untuk mendapatkan token baru
- Pastikan format header: `Authorization: Bearer <token>`
- Cek JWT_SECRET di `.env` konsisten

---

## 📚 Documentation

- **README.md** - Overview & main documentation
- **API_TESTING.md** - Detailed API testing guide
- **DEPLOYMENT.md** - Production deployment guide
- **database.sql** - Complete database schema

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📞 Support

Jika menemui masalah:

1. Cek dokumentasi di folder ini
2. Cek error logs di console
3. Buka issue di GitHub repository
4. Contact: support@bicyclehub.com

---

## ✅ Checklist Development

- [ ] Database setup selesai
- [ ] Environment variables configured
- [ ] Aplikasi berjalan tanpa error
- [ ] Test register & login
- [ ] Test create bicycle
- [ ] Test order flow
- [ ] Test payment flow
- [ ] Upload file berfungsi
- [ ] Authentication berfungsi
- [ ] Authorization (role) berfungsi

---

Happy Coding! 🚴‍♂️💨
