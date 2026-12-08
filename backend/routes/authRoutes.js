const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// POST /api/v1/auth/register - Register new customer
router.post('/register', register);

// POST /api/v1/auth/login - Login and get JWT
router.post('/login', login);

module.exports = router;
