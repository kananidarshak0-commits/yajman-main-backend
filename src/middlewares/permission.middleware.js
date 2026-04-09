const response = require('../utils/response');
const constant = require('../constants');
const { checkCategoryAccess, checkFormAccess } = require('../utils/permission.helper');

/**
 * Check category permission middleware
 * Expects categoryId in req.params or req.body
 */
const checkCategoryPermission = async (req, res, next) => {
    try {
        // Superadmin bypasses permission checks
        if (req.user.role === 'superadmin') {
            return next();
        }

        const categoryId = req.params.categoryId || req.body.categoryId;

        if (!categoryId) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.BAD_REQUEST,
                status: constant.STATUS_CODE.BAD_REQUEST,
            });
        }

        const hasAccess = await checkCategoryAccess(req.user._id, categoryId);

        if (!hasAccess) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.NO_ACCESS_CATEGORY,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

        next();
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Check form permission middleware factory
 * @param {string} action - Action to check: 'view', 'add', 'edit', 'delete'
 */
const checkFormPermission = (action = 'view') => {
    return async (req, res, next) => {
        try {
            // Superadmin bypasses permission checks
            if (req.user.role === 'superadmin') {
                return next();
            }

            const formId = req.params.formId || req.params.id || req.body.formId || req.query.formId;

            if (!formId) {
                return response.error({
                    res,
                    msg: constant.ERROR_MSGS.BAD_REQUEST,
                    status: constant.STATUS_CODE.BAD_REQUEST,
                });
            }

            const permission = await checkFormAccess(req.user._id, formId, action);

            if (!permission) {
                const actionMsgMap = {
                    view: constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                    add: constant.ERROR_MSGS.NO_ADD_PERMISSION,
                    edit: constant.ERROR_MSGS.NO_EDIT_PERMISSION,
                    delete: constant.ERROR_MSGS.NO_DELETE_PERMISSION,
                };
                return response.error({
                    res,
                    msg: actionMsgMap[action] || constant.ERROR_MSGS.PERMISSION_DENIED,
                    status: constant.STATUS_CODE.FORBIDDEN,
                });
            }

            // Attach permission to request for use in controllers
            req.formPermission = permission;
            next();
        } catch (error) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
                status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
            });
        }
    };
};

module.exports = {
    checkCategoryPermission,
    checkFormPermission,
};
