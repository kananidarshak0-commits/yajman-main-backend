const formService = require('../services/form.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Create a new form
 * POST /v1/forms
 */
const create = async (req, res) => {
    try {
        const form = await formService.create(req.body, req.user._id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FORM_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: form,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.message === 'Form name already exists in this category') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_EXISTS,
                status: constant.STATUS_CODE.CONFLICT,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

//** Get all forms
// GET /v1/forms */
const getAll = async (req, res) => {
    try {
        const forms = await formService.getAll(req.query);

        return response.success({
            res,
            msg: constant.INFO_MSGS.FORMS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: forms,
        });
    } catch (error) {
        return response.error({
            res,
            msg: error.message || constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: error.statusCode || constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};


/**
 * Get form by ID
 * GET /v1/forms/:id
 */
const getById = async (req, res) => {
    try {
        const form = await formService.getById(
            req.params.id,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.FORM_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: form,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORBIDDEN,
                status: constant.STATUS_CODE.FORBIDDEN,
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
 * Get forms by category ID
 * GET /v1/forms/category/:categoryId
 */
const getByCategoryId = async (req, res) => {
    try {
        const forms = await formService.getByCategoryId(
            req.params.categoryId,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.FORMS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: forms,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORBIDDEN,
                status: constant.STATUS_CODE.FORBIDDEN,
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
 * Update form
 * PUT /v1/forms/:id
 */
const update = async (req, res) => {
    try {
        const form = await formService.update(req.params.id, req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FORM_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: form,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.message === 'Form name already exists in this category') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_EXISTS,
                status: constant.STATUS_CODE.CONFLICT,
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
 * Delete form
 * DELETE /v1/forms/:id
 */
const remove = async (req, res) => {
    try {
        await formService.remove(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.FORM_DELETED,
            status: constant.STATUS_CODE.OK,
            data: {},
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

module.exports = {
    create,
    getAll,
    getById,
    getByCategoryId,
    update,
    remove,
};
