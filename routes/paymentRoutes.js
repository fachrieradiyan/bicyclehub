const express = require('express');
const router = express.Router();
const {
  uploadPaymentProof,
  getAllPayments,
  verifyPayment
} = require('../controllers/paymentController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const { upload, handleMulterError } = require('../middleware/uploadMiddleware');

// POST /api/payments - Upload bukti pembayaran (Khusus Pembeli)
router.post(
  '/',
  verifyToken,
  checkRole(['pembeli']),
  upload.single('bukti_pembayaran'),
  handleMulterError,
  uploadPaymentProof
);

// GET /api/admin/payments - Get semua pembayaran (Khusus Admin)
router.get('/admin/payments', verifyToken, checkRole(['admin']), getAllPayments);

// PUT /api/admin/payments/:id/verify - Verifikasi pembayaran (Khusus Admin)
router.put('/admin/payments/:id/verify', verifyToken, checkRole(['admin']), verifyPayment);

module.exports = router;
