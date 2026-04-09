const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/v1/dashboard/superadmin - Super admin dashboard (superadmin only)
router.get('/superadmin', requireSuperAdmin, dashboardController.getSuperAdminStats);

// GET /api/v1/dashboard/user - User dashboard (any authenticated user)
router.get('/user', dashboardController.getUserStats);

module.exports = router;
