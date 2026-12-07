# 🚴 Bicycle Hub - Backend API

Backend API untuk aplikasi jual beli sepeda bekas dengan sistem pembayaran terintegrasi.

## 📋 Deskripsi

Bicycle Hub adalah REST API berbasis Express.js dan MySQL untuk marketplace sepeda bekas yang mendukung:
- Multi-role user (Admin, Penjual, Pembeli)
- CRUD produk sepeda dengan upload gambar
- Sistem order dan tracking status
- Payment verification oleh admin
- Authentication dengan JWT

---

## 🌿 Branch Structure

### `main` (default)
Branch utama untuk production-ready code.

### `fitur-backend`
Branch untuk development backend features:
- Complete REST API
- Authentication & Authorization
- Role-based access control
- Image upload handling
- Payment system
- Order management

---

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- MySQL Database (Aiven Cloud atau Local)
- npm atau yarn

### Installation

1. Clone repository:
```bash
git clone https://github.com/fachrieradiyan/bicyclehub.git
cd bicyclehub
git checkout fitur-backend
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env
# Edit .env dengan database credentials Anda
```

4. Import database:
```bash
# Import schema dan data awal
mysql -u username -p database_name < database.sql
mysql -u username -p database_name < seed_data.sql
```

5. Run server:
```bash
npm start
# atau development mode:
npm run dev
```

Server akan berjalan di `http://localhost:3000`

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
Gunakan JWT token di header:
```
Authorization: Bearer <your_token>
```

### Endpoints

#### Auth
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user

#### Bicycles
- `GET /api/bicycles` - Get semua sepeda (public)
- `GET /api/bicycles/:id` - Get detail sepeda
- `GET /api/bicycles/seller/bicycles` - Get sepeda milik penjual (auth)
- `POST /api/bicycles` - Create sepeda baru (penjual only)
- `PUT /api/bicycles/:id` - Update sepeda (penjual only)
- `DELETE /api/bicycles/:id` - Delete sepeda (penjual only)

#### Orders
- `POST /api/orders` - Create order baru (pembeli)
- `GET /api/orders/buyer` - Get order pembeli (pembeli)
- `GET /api/orders/seller` - Get order penjual (penjual)
- `PUT /api/orders/:id/confirm` - Konfirmasi order (penjual)
- `PUT /api/orders/:id/complete` - Selesaikan order (pembeli)

#### Payments
- `POST /api/payments` - Upload bukti bayar (pembeli)
- `GET /api/admin/payments` - Get semua payment (admin)
- `PUT /api/admin/payments/:id/verify` - Verify payment (admin)

#### Categories
- `GET /api/categories` - Get semua kategori

Lihat file `API_TESTING.md` untuk detail lengkap.

---

## 🗄️ Database Schema

### Users
```sql
- id (PK)
- nama
- email (unique)
- password (hashed)
- no_hp
- alamat
- role (admin/penjual/pembeli)
```

### Bicycles
```sql
- id (PK)
- seller_id (FK → users)
- category_id (FK → categories)
- nama_sepeda
- merek
- deskripsi
- harga
- kondisi
- foto_sepeda
- status_stok (tersedia/dipesan/terjual)
```

### Orders
```sql
- id (PK)
- buyer_id (FK → users)
- bicycle_id (FK → bicycles)
- total_harga
- status_pesanan (enum)
```

### Payments
```sql
- id (PK)
- order_id (FK → orders)
- bukti_pembayaran
- status_pembayaran (pending/verified/rejected)
```

### Categories
```sql
- id (PK)
- nama_kategori
- deskripsi
```

---

## 🔐 Security

- Passwords di-hash dengan bcrypt
- JWT untuk authentication
- Role-based authorization
- Input validation & sanitization
- File upload dengan Multer (image only)
- CORS enabled untuk Flutter web
- **PENTING:** File `.env` tidak di-commit ke repo (berisi credentials)

---

## 📁 Project Structure

```
backend bicycle/
├── config/
│   └── db.js              # Database connection
├── controllers/
│   ├── authController.js
│   ├── bicycleController.js
│   ├── orderController.js
│   ├── paymentController.js
│   └── categoryController.js
├── middleware/
│   ├── authMiddleware.js  # JWT verification
│   └── uploadMiddleware.js # Multer config
├── routes/
│   ├── authRoutes.js
│   ├── bicycleRoutes.js
│   ├── orderRoutes.js
│   ├── paymentRoutes.js
│   └── categoryRoutes.js
├── uploads/               # Uploaded images
├── server.js              # Entry point
├── package.json
├── database.sql           # DB schema
└── seed_data.sql          # Sample data
```

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (Aiven Cloud)
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **File Upload:** Multer
- **CORS:** cors
- **Environment:** dotenv
- **Database Client:** mysql2

---

## 🧪 Testing

Gunakan Thunder Client, Postman, atau curl untuk testing API.

Import Postman collection dari `postman_collection.json`.

Contoh test dengan curl:
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Test User","email":"test@test.com","password":"password123","no_hp":"08123456789","alamat":"Jakarta","role":"pembeli"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'

# Get bicycles
curl http://localhost:3000/api/bicycles
```

---

## 🚦 Order Flow

```
1. Pembeli pesan sepeda
   ↓ status: menunggu_pembayaran

2. Pembeli upload bukti bayar
   ↓ status: menunggu_verifikasi_admin

3. Admin verify payment
   ↓ status: menunggu_konfirmasi_penjual

4. Penjual konfirmasi & kirim
   ↓ status: diproses_dikirim

5. Pembeli konfirmasi diterima
   ↓ status: selesai
```

---

## 📝 Environment Variables

Buat file `.env` dengan isi:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=your_mysql_host
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=bicycle_hub

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Upload
MAX_FILE_SIZE=5242880
```

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b fitur-nama-fitur`
3. Commit changes: `git commit -m 'Add some feature'`
4. Push to branch: `git push origin fitur-nama-fitur`
5. Create Pull Request ke branch `main`

---

## 📄 License

MIT License - bebas digunakan untuk project pribadi atau komersial.

---

## 👨‍💻 Author

**Fachrie Radiyan**
- GitHub: [@fachrieradiyan](https://github.com/fachrieradiyan)

---

## 📞 Support

Jika ada bug atau pertanyaan, silakan buat Issue di GitHub repository.

---

## 🎯 Roadmap

- [ ] Unit testing dengan Jest
- [ ] CI/CD pipeline
- [ ] Docker containerization
- [ ] API rate limiting
- [ ] Email notification
- [ ] SMS notification via Twilio
- [ ] Admin dashboard web
- [ ] Logging dengan Winston
- [ ] API documentation dengan Swagger

---

**Happy Coding! 🚀**
