const formService = require('../services/form.service');
const formDataService = require('../services/formData.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Get public form by ID
 * GET /v1/public/forms/:id
 */
const getPublicForm = async (req, res) => {
    try {
        // Fetch form with 'public' role to bypass permission checks but enforce isPublic
        const form = await formService.getById(req.params.id, null, 'public');

        if (!form.isPublic) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORBIDDEN,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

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
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Submit data to public form
 * POST /v1/public/forms/:id/submit
 */
const submitPublicForm = async (req, res) => {
    try {
        // Check if form is public
        const form = await formService.getById(req.params.id, null, 'public');
        if (!form.isPublic) {
            return response.error({
                res,
                msg: 'This form is not public',
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

        // Optional user ID if authenticated
        const userId = req.user ? req.user._id : null;
        const userRole = req.user ? req.user.role : 'public';

        const record = await formDataService.create(req.params.id, req.body.data || req.body, userId, userRole);

        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORD_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: record,
        });
    } catch (error) {
        return response.error({
            res,
            msg: error.message || constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: error.statusCode || constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
            data: error.errors || null
        });
    }
};

module.exports = {
    getPublicForm,
    submitPublicForm,
};
