const categoryService = require('../services/category.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Get all categories
 * GET /v1/categories
 */
const getAll = async (req, res) => {
    try {
        const categories = await categoryService.getAll(req.query);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORIES_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: categories,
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
 * Get assigned categories for user
 * GET /v1/categories/assigned
 */
const getAssigned = async (req, res) => {
    try {
        const categories = await categoryService.getAssigned(req.user._id, req.query);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORIES_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: categories,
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
 * Create a new category
 * POST /v1/categories
 */
const create = async (req, res) => {
    try {
        const category = await categoryService.create(req.body, req.user._id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORY_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: category,
        });
    } catch (error) {
        if (error.message === 'Category name already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_EXISTS,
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
 * Get category by ID
 * GET /v1/categories/:id
 */
const getById = async (req, res) => {
    try {
        const category = await categoryService.getById(
            req.params.id,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORY_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: category,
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
 * Update category
 * PUT /v1/categories/:id
 */
const update = async (req, res) => {
    try {
        const category = await categoryService.update(req.params.id, req.body);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORY_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: category,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.message === 'Category name already exists') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_EXISTS,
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
 * Delete category
 * DELETE /v1/categories/:id
 */
const remove = async (req, res) => {
    try {
        await categoryService.remove(req.params.id);
        return response.success({
            res,
            msg: constant.INFO_MSGS.CATEGORY_DELETED,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_NOT_FOUND,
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
 * Export category data
 * GET /v1/categories/:id/export
 */
const exportData = async (req, res) => {
    try {
        const workbook = await categoryService.exportData(req.params.id);

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=category_export_${req.params.id}.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.CATEGORY_NOT_FOUND,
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
    getAssigned,
    create,
    getById,
    update,
    remove,
    exportData,
};
