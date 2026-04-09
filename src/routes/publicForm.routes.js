const express = require('express');
const publicFormController = require('../controllers/publicForm.controller');
const optionalAuth = require('../middlewares/optionalAuth.middleware');
const validate = require('../middlewares/validate.middleware');
const { formIdSchema } = require('../validations/form.validation');

const router = express.Router();

/**
 * Public routes (No Bearer token required, but optional)
 */

// GET /v1/public/forms/:id - Get form and fields publicly
router.get('/:id', validate(formIdSchema), publicFormController.getPublicForm);

// POST /v1/public/forms/:id/submit - Submit form data publicly
router.post('/:id/submit', optionalAuth, validate(formIdSchema), publicFormController.submitPublicForm);

module.exports = router;
