const express = require('express');
const formFieldController = require('../controllers/formField.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const {
    createFieldSchema,
    bulkCreateFieldsSchema,
    updateFieldSchema,
    fieldIdSchema,
    fieldsByFormSchema,
    reorderFieldsSchema,
} = require('../validations/formField.validation');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/v1/form-fields - Create single field
router.post('/', formFieldController.create);

// POST /api/v1/form-fields/bulk - Bulk create fields
router.post('/bulk', formFieldController.bulkCreate);

// PUT /api/v1/form-fields/reorder - Reorder fields
router.put('/reorder', formFieldController.reorder);

// GET /api/v1/form-fields/form/:formId - Get fields by form
router.get('/form/:formId', formFieldController.getByFormId);

// GET /api/v1/form-fields/:id - Get single field
router.get('/:id', formFieldController.getById);

// PUT /api/v1/form-fields/:id - Update field
router.put('/:id', formFieldController.update);

// DELETE /api/v1/form-fields/:id - Delete field
router.delete('/:id', formFieldController.remove);

module.exports = router;
