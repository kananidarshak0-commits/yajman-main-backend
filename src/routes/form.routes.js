const express = require('express');
const formController = require('../controllers/form.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { createFormSchema, updateFormSchema, formIdSchema, formByCategorySchema } = require('../validations/form.validation');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/v1/forms/category/:categoryId - Get forms by category
router.get('/category/:categoryId', validate(formByCategorySchema), formController.getByCategoryId);

// GET /api/v1/forms/:id - Get form by ID
router.get('/:id', validate(formIdSchema), formController.getById);

router.use(requireSuperAdmin);

// POST /api/v1/forms - Create new form
router.post('/', validate(createFormSchema), formController.create);

// GET /api/v1/forms - Get all forms
router.get('/', formController.getAll);



// PUT /api/v1/forms/:id - Update form
router.put('/:id', validate(updateFormSchema), formController.update);

// DELETE /api/v1/forms/:id - Delete form
router.delete('/:id', validate(formIdSchema), formController.remove);

module.exports = router;
