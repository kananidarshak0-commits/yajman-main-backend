const express = require('express');
const categoryController = require('../controllers/category.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { createCategorySchema, updateCategorySchema, categoryIdSchema } = require('../validations/category.validation');

const router = express.Router();

// All routes require authentication and superadmin role
router.use(authMiddleware);

// GET /api/v1/categories/assigned - Get assigned categories for user
router.get('/assigned', categoryController.getAssigned);

// GET /api/v1/categories/:id - Get category by ID
router.get('/:id', validate(categoryIdSchema), categoryController.getById);

router.use(requireSuperAdmin);

// GET /api/v1/categories - Get all categories
router.get('/', categoryController.getAll);

// GET /api/v1/categories/:id/export - Export category data
router.get('/:id/export', validate(categoryIdSchema), categoryController.exportData);

// POST /api/v1/categories - Create new category
router.post('/', validate(createCategorySchema), categoryController.create);

// PUT /api/v1/categories/:id - Update category
router.put('/:id', validate(updateCategorySchema), categoryController.update);

// DELETE /api/v1/categories/:id - Delete category
router.delete('/:id', validate(categoryIdSchema), categoryController.remove);

module.exports = router;
