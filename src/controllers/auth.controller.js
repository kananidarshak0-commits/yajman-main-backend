const authService = require('../services/auth.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Register a new user
 * POST /v1/auth/register
 */
const register = async (req, res) => {
    try {
        const result = await authService.register(req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.REGISTER_SUCCESS,
            status: constant.STATUS_CODE.CREATED,
            data: result,
        });
    } catch (error) {
        // Handle specific errors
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
 * Login user
 * POST /v1/auth/login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        return response.success({
            res,
            msg: constant.INFO_MSGS.LOGIN_SUCCESS,
            status: constant.STATUS_CODE.OK,
            data: result,
        });
    } catch (error) {
        if (error.message === 'Invalid credentials') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.INVALID_CREDENTIALS,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }
        if (error.message.includes('inactive')) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.ACCOUNT_INACTIVE,
                status: constant.STATUS_CODE.UNAUTHORIZED,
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
 * Get current user info
 * GET /v1/auth/me
 */
const getMe = async (req, res) => {
    try {
        const user = await authService.getMe(req.user._id);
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
 * Logout user
 * POST /v1/auth/logout
 */
const logout = async (req, res) => {
    try {
        return response.success({
            res,
            msg: constant.INFO_MSGS.LOGOUT_SUCCESS,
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
    register,
    login,
    getMe,
    logout,
};
