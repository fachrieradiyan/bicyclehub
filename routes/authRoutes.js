const express = require('express');
const router = express.Router();
// GUNAKAN CONTROLLER ASLI (database real)
const { register, login } = require('../controllers/authController');

// POST /api/auth/register - Register user baru
router.post('/register', register);

// POST /api/auth/login - Login user
router.post('/login', login);

module.exports = router;
