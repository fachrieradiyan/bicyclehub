# Test API dengan Merek dan Gambar

## ✅ Update yang Sudah Dilakukan:

1. **Kolom `merek` ditambahkan** ke tabel bicycles
2. **10 gambar sepeda nyata** sudah didownload ke folder `uploads/`
3. **Controller updated** untuk include merek di semua endpoint
4. **Data existing** sudah di-update dengan merek

---

## 📡 Test Endpoints

### 1. Get All Bicycles (dengan Merek)

**Request:**
```
GET http://localhost:3000/api/bicycles
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "merek": "Polygon",
      "nama_sepeda": "Strattos S7",
      "deskripsi": "Roadbike carbon frame...",
      "harga": 8500000,
      "kondisi": "bekas_baik",
      "foto_sepeda": "uploads/roadbike-1.jpg",
      "status_stok": "tersedia",
      "category_id": 1,
      "nama_kategori": "Roadbike",
      "seller_id": 2,
      "nama_penjual": "Toko Sepeda Jaya",
      "no_hp_penjual": "081234567890"
    }
  ]
}
```

### 2. Akses Gambar

**URL:**
```
http://localhost:3000/uploads/roadbike-1.jpg
http://localhost:3000/uploads/mtb-1.jpg
http://localhost:3000/uploads/folding-1.jpg
```

Browser akan menampilkan gambar sepeda nyata dari Unsplash.

---

## 🚀 Restart Server

Sebelum test, restart server:

```bash
# Stop server yang lama (Ctrl + C)
# Start lagi
node server.js
```

atau

```bash
npm start
```

---

## 📋 List Produk dengan Merek dan Gambar:

1. **Polygon Strattos S7** - roadbike-1.jpg
2. **Giant TCR Advanced** - roadbike-2.jpg
3. **Polygon Bend RV** - gravel-1.jpg
4. **Thrill Vanquish 3.0** - mtb-1.jpg
5. **Polygon Xtrada 6** - mtb-2.jpg
6. **Custom Fixed Gear** - fixie-1.jpg
7. **Polygon Urbano 3** - folding-1.jpg
8. **Dahon Boardwalk D7** - folding-2.jpg
9. **BMX Freestyle** - bmx-1.jpg
10. **Generic Roadbike** - roadbike-3.jpg

Semua gambar sudah ada di folder `uploads/`!
