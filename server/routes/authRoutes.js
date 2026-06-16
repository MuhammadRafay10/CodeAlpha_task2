const express = require('express');
const router = express.Router();
const { registerUser, loginUser, followUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware'); // Top par require kar liya

// 1. New account banane ke liye: POST /api/auth/register
router.post('/register', registerUser);

// 2. Login karne ke liye: POST /api/auth/login
router.post('/login', loginUser);

// 3. User ko follow/unfollow karne ke liye: PUT /api/auth/user/:id/follow
router.put('/user/:id/follow', protect, followUser);

module.exports = router;