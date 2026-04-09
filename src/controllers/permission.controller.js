const permissionService = require('../services/permission.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Assign permissions to a user
 * POST /v1/permissions/assign
 */
const assign = async (req, res) => {
    try {
        const { userId, permissions } = req.body;
        await permissionService.assign(userId, permissions);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_ASSIGNED,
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
 * Get all permissions for a user
 * GET /v1/permissions/user/:userId
 */
const getUserPermissions = async (req, res) => {
    try {
        const permissions = await permissionService.getUserPermissions(req.params.userId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: permissions,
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
 * Get accessible categories for a user (for sidebar)
 * GET /v1/permissions/user/:userId/categories
 */
const getUserCategories = async (req, res) => {
    try {
        const categories = await permissionService.getUserCategories(req.params.userId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORIES_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: categories,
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
 * Get form permission for a user
 * GET /v1/permissions/user/:userId/form/:formId
 */
const getFormPermission = async (req, res) => {
    try {
        const permission = await permissionService.getFormPermission(req.params.userId, req.params.formId);
        if (!permission) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.DATA_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: permission,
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
 * Update specific permissions
 * PUT /v1/permissions/update
 */
const update = async (req, res) => {
    try {
        await permissionService.update(req.body.permissions);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_UPDATED,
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

/**
 * Delete all permissions for a user
 * DELETE /v1/permissions/user/:userId
 */
const deleteAll = async (req, res) => {
    try {
        await permissionService.deleteAll(req.params.userId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_DELETED,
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
 * Delete category permissions for a user
 * DELETE /v1/permissions/user/:userId/category/:categoryId
 */
const deleteCategory = async (req, res) => {
    try {
        await permissionService.deleteCategory(req.params.userId, req.params.categoryId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.PERMISSIONS_DELETED,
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

module.exports = {
    assign,
    getUserPermissions,
    getUserCategories,
    getFormPermission,
    update,
    deleteAll,
    deleteCategory,
};
