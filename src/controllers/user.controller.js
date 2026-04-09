const userService = require('../services/user.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Get all users
 * GET /v1/users
 */
const getAll = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const usersData = await userService.getAll({ page, limit, search });
        return response.success({
            res,
            msg: constant.INFO_MSGS.USERS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: usersData,
        });
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Create a new user
 * POST /v1/users
 */
const create = async (req, res) => {
    try {
        const user = await userService.create(req.body, req.user._id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.USER_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: user,
        });
    } catch (error) {
        if (error.message === 'Username already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USERNAME_EXISTS,
                status: constant.STATUS_CODE.CONFLICT,
            });
        }
        if (error.message === 'Email already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.EMAIL_EXISTS,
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
 * Get user by ID
 * GET /v1/users/:id
 */
const getById = async (req, res) => {
    try {
        const user = await userService.getById(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.USER_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: user,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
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
 * Update user
 * PUT /v1/users/:id
 */
const update = async (req, res) => {
    try {
        const user = await userService.update(req.params.id, req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.USER_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: user,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.message === 'Username already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USERNAME_EXISTS,
                status: constant.STATUS_CODE.CONFLICT,
            });
        }
        if (error.message === 'Email already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.EMAIL_EXISTS,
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
 * Delete user
 * DELETE /v1/users/:id
 */
const remove = async (req, res) => {
    try {
        await userService.remove(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.USER_DELETED,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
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
 * Reset user password
 * PUT /v1/users/:id/reset-password
 */
const resetPassword = async (req, res) => {
    try {
        await userService.resetPassword(req.params.id, req.body.password);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PASSWORD_RESET,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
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
 * Update user status
 * PUT /v1/users/:id/status
 */
const updateStatus = async (req, res) => {
    try {
        const user = await userService.updateStatus(req.params.id, req.body.status);
        return response.success({
            res,
            msg: constant.INFO_MSGS.STATUS_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: user,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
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
    getAll,
    create,
    getById,
    update,
    remove,
    resetPassword,
    updateStatus,
};
