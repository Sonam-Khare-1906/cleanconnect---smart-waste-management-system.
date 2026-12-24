const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Public authentication routes
router.post('/register', register);
router.post('/login', login);

// Protected route returning the logged-in user's profile
router.get('/me', authenticate, getMe);

module.exports = router;
