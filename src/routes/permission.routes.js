const express = require('express');
const permissionController = require('../controllers/permission.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const {
    assignPermissionsSchema,
    updatePermissionsSchema,
    userIdParamSchema,
    userFormPermissionSchema,
    userCategoryPermissionSchema,
} = require('../validations/permission.validation');

const router = express.Router();

// All routes require authentication and superadmin role
router.use(authMiddleware);
router.use(requireSuperAdmin);

// POST /api/v1/permissions/assign - Assign permissions to user
router.post('/assign', validate(assignPermissionsSchema), permissionController.assign);

// PUT /api/v1/permissions/update - Update specific permissions
router.put('/update', validate(updatePermissionsSchema), permissionController.update);

// GET /api/v1/permissions/user/:userId - Get all permissions for user
router.get('/user/:userId', validate(userIdParamSchema), permissionController.getUserPermissions);

// GET /api/v1/permissions/user/:userId/categories - Get accessible categories for user
router.get('/user/:userId/categories', validate(userIdParamSchema), permissionController.getUserCategories);

// GET /api/v1/permissions/user/:userId/form/:formId - Get form permission for user
router.get('/user/:userId/form/:formId', validate(userFormPermissionSchema), permissionController.getFormPermission);

// DELETE /api/v1/permissions/user/:userId - Delete all user permissions
router.delete('/user/:userId', validate(userIdParamSchema), permissionController.deleteAll);

// DELETE /api/v1/permissions/user/:userId/category/:categoryId - Delete category permissions
router.delete('/user/:userId/category/:categoryId', validate(userCategoryPermissionSchema), permissionController.deleteCategory);

module.exports = router;
