const formFieldService = require('../services/formField.service');
const response = require('../utils/response');
const constant = require('../constants');
const { Form, UserPermission } = require('../models');
const { getVisibleFields } = require('../utils/permission.helper');

/**
 * Create a single form field
 * POST /v1/form-fields
 */
const create = async (req, res) => {
    try {
        const { formId } = req.body;
        const form = await Form.findById(formId);
        if (!form) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }

        // Only superadmin or logged-in users for public forms can add fields
        if (req.user.role !== 'superadmin' && !form.isPublic) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORBIDDEN,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

        const field = await formFieldService.create(req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELD_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: field,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Bulk create form fields
 * POST /v1/form-fields/bulk
 */
const bulkCreate = async (req, res) => {
    try {
        const { formId, fields } = req.body;
        const form = await Form.findById(formId);
        if (!form) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }

        if (req.user.role !== 'superadmin' && !form.isPublic) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORBIDDEN,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

        const createdFields = await formFieldService.bulkCreate(formId, fields);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELDS_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: createdFields,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get fields by form ID
 * GET /v1/form-fields/form/:formId
 */
const getByFormId = async (req, res) => {
    try {
        const { formId } = req.params;
        const form = await Form.findById(formId);
        if (!form) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }

        // Allow access if superadmin OR public form OR user has permission
        if (req.user.role !== 'superadmin' && !form.isPublic) {
            const permission = await UserPermission.findOne({
                userId: req.user._id,
                formId,
                formGranted: true,
            });
            if (!permission) {
                return response.error({
                    res,
                    msg: constant.ERROR_MSGS.FORBIDDEN,
                    status: constant.STATUS_CODE.FORBIDDEN,
                });
            }
        }

        const includeInactive = req.query.includeInactive === 'true';
        const fields = await formFieldService.getByFormId(formId, includeInactive);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELDS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: fields,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Update field
 * PUT /v1/form-fields/:id
 */
const update = async (req, res) => {
    try {
        if (req.user.role !== 'superadmin') {
            return response.error({
                res,
                msg: 'Only superadmins can update field definitions',
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        const field = await formFieldService.update(req.params.id, req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELD_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: field,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FIELD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get single form field
 * GET /v1/form-fields/:id
 */
const getById = async (req, res) => {
    try {
        const field = await formFieldService.getById(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELD_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: field,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FIELD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Delete field
 */
const remove = async (req, res) => {
    try {
        if (req.user.role !== 'superadmin') {
            return response.error({
                res,
                msg: 'Only superadmins can deactivate field definitions',
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        await formFieldService.remove(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELD_DELETED,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FIELD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Reorder fields
 * PUT /v1/form-fields/reorder
 */
const reorder = async (req, res) => {
    try {
        if (req.user.role !== 'superadmin') {
            return response.error({
                res,
                msg: 'Only superadmins can reorder field definitions',
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        await formFieldService.reorder(req.body.fields);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FIELDS_REORDERED,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = {
    create,
    bulkCreate,
    getByFormId,
    update,
    remove,
    reorder,
    getById,
};
