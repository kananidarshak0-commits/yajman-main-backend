const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema } = require('../validations/auth.validation');

const router = express.Router();

// POST /api/v1/auth/register - Register new user
router.post('/register', validate(registerSchema), authController.register);

// POST /api/v1/auth/login - Login user
router.post('/login', validate(loginSchema), authController.login);

// GET /api/v1/auth/me - Get current user (protected)
router.get('/me', authMiddleware, authController.getMe);

// POST /api/v1/auth/logout - Logout user (protected)
router.post('/logout', authMiddleware, authController.logout);

module.exports = router;
