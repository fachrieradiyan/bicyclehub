const jwt = require('jsonwebtoken');

// Middleware untuk memverifikasi JWT token
const verifyToken = (req, res, next) => {
  try {
    // Ambil token dari header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Token tidak ditemukan. Silakan login terlebih dahulu.'
      });
    }

    // Format: Bearer <token>
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Format token tidak valid. Gunakan format: Bearer <token>'
      });
    }

    // Verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Sisipkan data user ke request object
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token telah kadaluarsa. Silakan login kembali.'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memverifikasi token.',
      error: error.message
    });
  }
};

// Middleware untuk memeriksa role user
const checkRole = (rolesArray) => {
  return (req, res, next) => {
    try {
      // Pastikan req.user sudah ada (dari middleware verifyToken)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized. User tidak teridentifikasi.'
        });
      }

      // Cek apakah role user termasuk dalam rolesArray yang diizinkan
      if (!rolesArray.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Akses ditolak. Hanya ${rolesArray.join(', ')} yang dapat mengakses endpoint ini.`
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memeriksa role.',
        error: error.message
      });
    }
  };
};

module.exports = { verifyToken, checkRole };
