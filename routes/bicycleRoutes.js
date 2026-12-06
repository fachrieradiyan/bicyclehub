const express = require('express');
const router = express.Router();
const {
  getAllBicycles,
  getBicycleById,
  getSellerBicycles,
  createBicycle,
  updateBicycle,
  deleteBicycle
} = require('../controllers/bicycleController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const { upload, handleMulterError } = require('../middleware/uploadMiddleware');

// Routes Khusus Penjual (harus sebelum /:id untuk menghindari conflict)
// GET /api/bicycles/seller/bicycles - Get sepeda milik penjual
router.get('/seller/bicycles', verifyToken, checkRole(['penjual']), getSellerBicycles);

// Routes Publik
// GET /api/bicycles - Get semua sepeda dengan filter (Publik)
router.get('/', getAllBicycles);

// GET /api/bicycles/:id - Get detail sepeda by ID (Publik)
router.get('/:id', getBicycleById);

// POST /api/bicycles - Create sepeda baru (Khusus Penjual)
router.post(
  '/',
  verifyToken,
  checkRole(['penjual']),
  upload.single('foto_sepeda'),
  handleMulterError,
  createBicycle
);

// PUT /api/bicycles/:id - Update sepeda (Khusus Penjual pemilik)
router.put(
  '/:id',
  verifyToken,
  checkRole(['penjual']),
  upload.single('foto_sepeda'),
  handleMulterError,
  updateBicycle
);

// DELETE /api/bicycles/:id - Delete sepeda (Khusus Penjual pemilik)
router.delete('/:id', verifyToken, checkRole(['penjual']), deleteBicycle);

module.exports = router;
