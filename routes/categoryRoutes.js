const express = require('express');
const router = express.Router();
const { getAllCategories, getCategoryById } = require('../controllers/categoryController');

// GET /api/categories - Get semua kategori (Publik)
router.get('/', getAllCategories);

// GET /api/categories/:id - Get kategori by ID (Publik)
router.get('/:id', getCategoryById);

module.exports = router;
