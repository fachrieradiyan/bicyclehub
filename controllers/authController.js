const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Register user baru
const register = async (req, res) => {
  try {
    const { nama, email, password, no_hp, alamat, role } = req.body;

    // Validasi input
    if (!nama || !email || !password || !no_hp || !alamat || !role) {
      return res.status(400).json({
        success: false,
        message: 'Semua field harus diisi: nama, email, password, no_hp, alamat, role'
      });
    }

    // Validasi role (hanya pembeli atau penjual yang bisa register)
    if (!['pembeli', 'penjual'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role harus "pembeli" atau "penjual"'
      });
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid'
      });
    }

    // Validasi panjang password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 6 karakter'
      });
    }

    // Cek apakah email sudah terdaftar
    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar'
      });
    }

    // Hash password dengan bcrypt (salt rounds: 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user ke database
    const [result] = await pool.query(
      'INSERT INTO users (nama, email, password, no_hp, alamat, role, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [nama, email, hashedPassword, no_hp, alamat, role]
    );

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: {
        id: result.insertId,
        nama,
        email,
        no_hp,
        alamat,
        role
      }
    });

  } catch (error) {
    console.error('Error saat registrasi:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat registrasi',
      error: error.message
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password harus diisi'
      });
    }

    // Cari user berdasarkan email
    const [users] = await pool.query(
      'SELECT id, nama, email, password, no_hp, alamat, role FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Email tidak terdaftar'
      });
    }

    const user = users[0];

    // Bandingkan password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Password salah'
      });
    }

    // Buat JWT token dengan masa aktif 1 hari
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Return response sukses dengan token
    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          no_hp: user.no_hp,
          alamat: user.alamat,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Error saat login:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat login',
      error: error.message
    });
  }
};

module.exports = { register, login };
