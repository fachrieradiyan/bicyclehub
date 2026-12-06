const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

// Get semua sepeda (Publik) dengan filter dan pencarian
const getAllBicycles = async (req, res) => {
  try {
    const { search, category_id } = req.query;
    
    let query = `
      SELECT 
        b.id,
        b.merek,
        b.nama_sepeda,
        b.deskripsi,
        b.harga,
        b.kondisi,
        b.foto_sepeda,
        b.status_stok,
        b.created_at,
        c.id as category_id,
        c.nama_kategori,
        u.id as seller_id,
        u.nama as nama_penjual,
        u.no_hp as no_hp_penjual
      FROM bicycles b
      JOIN users u ON b.seller_id = u.id
      JOIN categories c ON b.category_id = c.id
      WHERE b.status_stok = 'tersedia'
    `;
    
    const queryParams = [];
    
    // Filter berdasarkan pencarian nama
    if (search) {
      query += ' AND b.nama_sepeda LIKE ?';
      queryParams.push(`%${search}%`);
    }
    
    // Filter berdasarkan kategori
    if (category_id) {
      query += ' AND b.category_id = ?';
      queryParams.push(category_id);
    }
    
    query += ' ORDER BY b.created_at DESC';
    
    const [bicycles] = await pool.query(query, queryParams);
    
    return res.status(200).json({
      success: true,
      message: 'Data sepeda berhasil diambil',
      data: bicycles
    });
    
  } catch (error) {
    console.error('Error saat mengambil data sepeda:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data sepeda',
      error: error.message
    });
  }
};

// Get detail sepeda by ID (Publik)
const getBicycleById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [bicycles] = await pool.query(`
      SELECT 
        b.id,
        b.merek,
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
        u.no_hp as no_hp_penjual,
        u.alamat as alamat_penjual
      FROM bicycles b
      JOIN users u ON b.seller_id = u.id
      JOIN categories c ON b.category_id = c.id
      WHERE b.id = ?
    `, [id]);
    
    if (bicycles.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sepeda tidak ditemukan'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Detail sepeda berhasil diambil',
      data: bicycles[0]
    });
    
  } catch (error) {
    console.error('Error saat mengambil detail sepeda:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil detail sepeda',
      error: error.message
    });
  }
};

// Get sepeda milik penjual (Khusus Penjual)
const getSellerBicycles = async (req, res) => {
  try {
    const sellerId = req.user.id;
    
    const [bicycles] = await pool.query(`
      SELECT 
        b.id,
        b.merek,
        b.nama_sepeda,
        b.deskripsi,
        b.harga,
        b.kondisi,
        b.foto_sepeda,
        b.status_stok,
        b.created_at,
        c.id as category_id,
        c.nama_kategori
      FROM bicycles b
      JOIN categories c ON b.category_id = c.id
      WHERE b.seller_id = ?
      ORDER BY b.created_at DESC
    `, [sellerId]);
    
    return res.status(200).json({
      success: true,
      message: 'Data sepeda penjual berhasil diambil',
      data: bicycles
    });
    
  } catch (error) {
    console.error('Error saat mengambil sepeda penjual:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data sepeda',
      error: error.message
    });
  }
};

// Create sepeda baru (Khusus Penjual)
const createBicycle = async (req, res) => {
  try {
    const { category_id, merek, nama_sepeda, deskripsi, harga, kondisi } = req.body;
    const sellerId = req.user.id;
    
    // Validasi input
    if (!category_id || !merek || !nama_sepeda || !deskripsi || !harga || !kondisi) {
      return res.status(400).json({
        success: false,
        message: 'Semua field harus diisi: category_id, merek, nama_sepeda, deskripsi, harga, kondisi'
      });
    }
    
    // Validasi kondisi
    if (!['baru', 'bekas_baik', 'bekas_rusak'].includes(kondisi)) {
      return res.status(400).json({
        success: false,
        message: 'Kondisi harus salah satu dari: baru, bekas_baik, bekas_rusak'
      });
    }
    
    // Validasi harga
    if (isNaN(harga) || parseFloat(harga) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Harga harus berupa angka positif'
      });
    }
    
    // Validasi kategori exists
    const [categories] = await pool.query('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kategori tidak ditemukan'
      });
    }
    
    // Validasi file foto
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Foto sepeda harus diupload'
      });
    }
    
    // Simpan hanya nama file saja, bukan full path
    const fotoFilename = req.file.filename;
    
    // Insert ke database
    const [result] = await pool.query(
      `INSERT INTO bicycles 
      (category_id, merek, seller_id, nama_sepeda, deskripsi, harga, kondisi, foto_sepeda, status_stok, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'tersedia', NOW())`,
      [category_id, merek, sellerId, nama_sepeda, deskripsi, harga, kondisi, fotoFilename]
    );
    
    return res.status(201).json({
      success: true,
      message: 'Sepeda berhasil ditambahkan',
      data: {
        id: result.insertId,
        category_id: parseInt(category_id),
        merek,
        seller_id: sellerId,
        nama_sepeda,
        deskripsi,
        harga: parseFloat(harga),
        kondisi,
        foto_sepeda: fotoFilename,
        status_stok: 'tersedia'
      }
    });
    
  } catch (error) {
    // Hapus file jika ada error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error menghapus file:', err);
      });
    }
    
    console.error('Error saat menambahkan sepeda:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menambahkan sepeda',
      error: error.message
    });
  }
};

// Update sepeda (Khusus Penjual pemilik)
const updateBicycle = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, merek, nama_sepeda, deskripsi, harga, kondisi } = req.body;
    const sellerId = req.user.id;
    
    // Cek apakah sepeda ada dan milik penjual ini
    const [bicycles] = await pool.query(
      'SELECT id, seller_id, foto_sepeda FROM bicycles WHERE id = ?',
      [id]
    );
    
    if (bicycles.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sepeda tidak ditemukan'
      });
    }
    
    if (bicycles[0].seller_id !== sellerId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk mengupdate sepeda ini'
      });
    }
    
    // Validasi kondisi jika diisi
    if (kondisi && !['baru', 'bekas_baik', 'bekas_rusak'].includes(kondisi)) {
      return res.status(400).json({
        success: false,
        message: 'Kondisi harus salah satu dari: baru, bekas_baik, bekas_rusak'
      });
    }
    
    // Validasi harga jika diisi
    if (harga && (isNaN(harga) || parseFloat(harga) <= 0)) {
      return res.status(400).json({
        success: false,
        message: 'Harga harus berupa angka positif'
      });
    }
    
    // Validasi kategori jika diisi
    if (category_id) {
      const [categories] = await pool.query('SELECT id FROM categories WHERE id = ?', [category_id]);
      if (categories.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan'
        });
      }
    }
    
    // Build update query dinamis
    const updates = [];
    const values = [];
    
    if (category_id) {
      updates.push('category_id = ?');
      values.push(category_id);
    }
    if (merek) {
      updates.push('merek = ?');
      values.push(merek);
    }
    if (nama_sepeda) {
      updates.push('nama_sepeda = ?');
      values.push(nama_sepeda);
    }
    if (deskripsi) {
      updates.push('deskripsi = ?');
      values.push(deskripsi);
    }
    if (harga) {
      updates.push('harga = ?');
      values.push(harga);
    }
    if (kondisi) {
      updates.push('kondisi = ?');
      values.push(kondisi);
    }
    
    // Jika ada file foto baru
    let newFotoFilename = null;
    if (req.file) {
      newFotoFilename = req.file.filename;
      updates.push('foto_sepeda = ?');
      values.push(newFotoFilename);
      
      // Hapus foto lama
      const oldFotoPath = bicycles[0].foto_sepeda;
      const oldFilePath = path.join(__dirname, '..', 'uploads', oldFotoPath);
      if (oldFotoPath && fs.existsSync(oldFilePath)) {
        fs.unlink(oldFilePath, (err) => {
          if (err) console.error('Error menghapus foto lama:', err);
        });
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data yang diupdate'
      });
    }
    
    values.push(id);
    
    const query = `UPDATE bicycles SET ${updates.join(', ')} WHERE id = ?`;
    await pool.query(query, values);
    
    // Ambil data terbaru
    const [updatedBicycle] = await pool.query(
      'SELECT * FROM bicycles WHERE id = ?',
      [id]
    );
    
    return res.status(200).json({
      success: true,
      message: 'Sepeda berhasil diupdate',
      data: updatedBicycle[0]
    });
    
  } catch (error) {
    // Hapus file baru jika ada error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error menghapus file:', err);
      });
    }
    
    console.error('Error saat mengupdate sepeda:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengupdate sepeda',
      error: error.message
    });
  }
};

// Delete sepeda (Khusus Penjual pemilik)
const deleteBicycle = async (req, res) => {
  try {
    const { id } = req.params;
    const sellerId = req.user.id;
    
    // Cek apakah sepeda ada dan milik penjual ini
    const [bicycles] = await pool.query(
      'SELECT id, seller_id, foto_sepeda, status_stok FROM bicycles WHERE id = ?',
      [id]
    );
    
    if (bicycles.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sepeda tidak ditemukan'
      });
    }
    
    if (bicycles[0].seller_id !== sellerId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk menghapus sepeda ini'
      });
    }
    
    // Cek apakah sepeda sedang dalam proses order
    if (['dipesan', 'terjual'].includes(bicycles[0].status_stok)) {
      return res.status(400).json({
        success: false,
        message: 'Tidak dapat menghapus sepeda yang sedang dipesan atau sudah terjual'
      });
    }
    
    // Hapus foto
    const fotoFilename = bicycles[0].foto_sepeda;
    const fotoPath = path.join(__dirname, '..', 'uploads', fotoFilename);
    if (fotoFilename && fs.existsSync(fotoPath)) {
      fs.unlink(fotoPath, (err) => {
        if (err) console.error('Error menghapus foto:', err);
      });
    }
    
    // Delete dari database
    await pool.query('DELETE FROM bicycles WHERE id = ?', [id]);
    
    return res.status(200).json({
      success: true,
      message: 'Sepeda berhasil dihapus'
    });
    
  } catch (error) {
    console.error('Error saat menghapus sepeda:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus sepeda',
      error: error.message
    });
  }
};

module.exports = {
  getAllBicycles,
  getBicycleById,
  getSellerBicycles,
  createBicycle,
  updateBicycle,
  deleteBicycle
};
