// MOCK AUTH CONTROLLER - UNTUK TESTING TANPA DATABASE
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock users database (in-memory)
const mockUsers = [
  {
    id: 1,
    nama: 'Admin System',
    email: 'admin@gmail.com',
    password: '$2b$10$rZ8K9L0mN1pQ2rS3tU4vV5wX6yZ7A8B9C0D1E2F3G4H5I6J7K8L9M', // admin123
    no_hp: '081234567890',
    alamat: 'Admin Office',
    role: 'admin'
  }
];

// Register user baru
const register = async (req, res) => {
  try {
    const { nama, email, password, no_hp, alamat, role } = req.body;

    // Validasi input
    if (!nama || !email || !password || !no_hp || !alamat || !role) {
      return res.status(400).json({
        success: false,
        message: 'Semua field harus diisi'
      });
    }

    // Validasi role
    if (!['pembeli', 'penjual'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role harus "pembeli" atau "penjual"'
      });
    }

    // Cek email sudah ada
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan ke mock database
    const newUser = {
      id: mockUsers.length + 1,
      nama,
      email,
      password: hashedPassword,
      no_hp,
      alamat,
      role
    };
    mockUsers.push(newUser);

    console.log('✅ MOCK: User registered:', email, role);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: {
        id: newUser.id,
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

    // Cari user
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Email tidak terdaftar'
      });
    }

    // Bandingkan password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Password salah'
      });
    }

    // Buat JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'secret-key',
      { expiresIn: '1d' }
    );

    console.log('✅ MOCK: User logged in:', email, user.role);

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
