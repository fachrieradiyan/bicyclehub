const express = require('express');
const router = express.Router();
const {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  confirmOrder,
  completeOrder
} = require('../controllers/orderController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// POST /api/orders - Create order baru (Khusus Pembeli)
router.post('/', verifyToken, checkRole(['pembeli']), createOrder);

// GET /api/orders/buyer - Get pesanan pembeli (Khusus Pembeli)
router.get('/buyer', verifyToken, checkRole(['pembeli']), getBuyerOrders);

// GET /api/orders/seller - Get pesanan masuk penjual (Khusus Penjual)
router.get('/seller', verifyToken, checkRole(['penjual']), getSellerOrders);

// PUT /api/orders/:id/confirm - Penjual konfirmasi pesanan (Khusus Penjual)
router.put('/:id/confirm', verifyToken, checkRole(['penjual']), confirmOrder);

// PUT /api/orders/:id/complete - Pembeli selesaikan pesanan (Khusus Pembeli)
router.put('/:id/complete', verifyToken, checkRole(['pembeli']), completeOrder);

module.exports = router;
