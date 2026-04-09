const express = require('express');
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const {
    createUserSchema,
    updateUserSchema,
    userIdSchema,
    resetPasswordSchema,
    updateStatusSchema,
    getUsersSchema,
} = require('../validations/user.validation');

const router = express.Router();

// All routes require authentication and superadmin role
router.use(authMiddleware);
router.use(requireSuperAdmin);

// GET /api/v1/users - Get all users
router.get('/', validate(getUsersSchema), userController.getAll);

// POST /api/v1/users - Create new user
router.post('/', validate(createUserSchema), userController.create);

// GET /api/v1/users/:id - Get user by ID
router.get('/:id', validate(userIdSchema), userController.getById);

// PUT /api/v1/users/:id - Update user
router.put('/:id', validate(updateUserSchema), userController.update);

// DELETE /api/v1/users/:id - Delete user
router.delete('/:id', validate(userIdSchema), userController.remove);

// PUT /api/v1/users/:id/reset-password - Reset user password
router.put('/:id/reset-password', validate(resetPasswordSchema), userController.resetPassword);

// PUT /api/v1/users/:id/status - Update user status
router.put('/:id/status', validate(updateStatusSchema), userController.updateStatus);

module.exports = router;
