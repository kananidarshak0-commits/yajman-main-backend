const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const categoryRoutes = require('./category.routes');
const formRoutes = require('./form.routes');
const formFieldRoutes = require('./formField.routes');
const permissionRoutes = require('./permission.routes');
const formDataRoutes = require('./formData.routes');
const dashboardRoutes = require('./dashboard.routes');
const publicFormRoutes = require('./publicForm.routes');
const eventRoutes = require('./event.routes');

const router = express.Router();

// Auth routes
router.use('/auth', authRoutes);

// Public routes (Anonymous access)
router.use('/public/forms', publicFormRoutes);
router.use('/events', eventRoutes);

// User management routes (superadmin only)
router.use('/users', userRoutes);

// Category routes (superadmin only)
router.use('/categories', categoryRoutes);

// Form routes (superadmin only)
router.use('/forms', formRoutes);

// Form field routes (superadmin only)
router.use('/form-fields', formFieldRoutes);

// Permission routes (superadmin only)
router.use('/permissions', permissionRoutes);

// Form data routes (authenticated users with permissions)
router.use('/form-data', formDataRoutes);

// Dashboard routes
router.use('/dashboard', dashboardRoutes);

module.exports = router;
