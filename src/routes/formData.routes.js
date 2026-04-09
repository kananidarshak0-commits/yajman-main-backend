const express = require('express');
const formDataController = require('../controllers/formData.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
    formDataIdSchema,
    formDataRecordSchema,
    createFormDataSchema,
    updateFormDataSchema,
    createFormDataBodySchema,
    getAllFormDataQuerySchema,
    exportPDFSchema,
} = require('../validations/formData.validation');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// POST /v1/form-data/:formId/export-pdf - Export form data to PDF
router.post('/:formId/export-pdf', validate(exportPDFSchema), formDataController.exportPDF);

// GET /api/v1/form-data - Get all data for a form (query param)
router.get('/', validate(getAllFormDataQuerySchema), formDataController.getAllWithQueryId);

// POST /api/v1/form-data - Create new record
router.post('/', validate(createFormDataBodySchema), formDataController.createWithBodyId);

// GET /api/v1/form-data/:formId/export - Export form data to Excel
router.get('/:formId/export', validate(formDataIdSchema), formDataController.exportExcel);

// GET /api/v1/form-data/:formId - Get all data for a form
router.get('/:formId', validate(formDataIdSchema), formDataController.getAll);

// GET /api/v1/form-data/:formId/:dataId - Get single record
router.get('/:formId/:dataId', validate(formDataRecordSchema), formDataController.getById);

// POST /api/v1/form-data/:formId - Create new record
router.post('/:formId', validate(createFormDataSchema), formDataController.create);

// PUT /api/v1/form-data/:formId/:dataId - Update record
router.put('/:formId/:dataId', validate(updateFormDataSchema), formDataController.update);

// DELETE /api/v1/form-data/:formId/:dataId - Delete record
router.delete('/:formId/:dataId', validate(formDataRecordSchema), formDataController.remove);

module.exports = router;
