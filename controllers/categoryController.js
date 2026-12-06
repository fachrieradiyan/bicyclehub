const { pool } = require('../config/db');

// Get semua kategori sepeda
const getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT id, nama_kategori, deskripsi, created_at FROM categories ORDER BY nama_kategori ASC'
    );

    return res.status(200).json({
      success: true,
      message: 'Data kategori berhasil diambil',
      data: categories
    });

  } catch (error) {
    console.error('Error saat mengambil kategori:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data kategori',
      error: error.message
    });
  }
};

// Get kategori by ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const [categories] = await pool.query(
      'SELECT id, nama_kategori, deskripsi, created_at FROM categories WHERE id = ?',
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kategori tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Data kategori berhasil diambil',
      data: categories[0]
    });

  } catch (error) {
    console.error('Error saat mengambil kategori:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data kategori',
      error: error.message
    });
  }
};

module.exports = { getAllCategories, getCategoryById };
