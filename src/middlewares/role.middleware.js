const response = require('../utils/response');
const constant = require('../constants');

/**
 * Require superadmin role middleware
 */
const requireSuperAdmin = (req, res, next) => {
    if (!req.user) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.UNAUTHORIZED,
            status: constant.STATUS_CODE.UNAUTHORIZED,
        });
    }

    if (req.user.role !== 'superadmin') {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.SUPERADMIN_REQUIRED,
            status: constant.STATUS_CODE.FORBIDDEN,
        });
    }

    next();
};

/**
 * Require active user middleware
 */
const requireActiveUser = (req, res, next) => {
    if (!req.user) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.UNAUTHORIZED,
            status: constant.STATUS_CODE.UNAUTHORIZED,
        });
    }

    if (req.user.status !== 'active') {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.ACCOUNT_INACTIVE,
            status: constant.STATUS_CODE.FORBIDDEN,
        });
    }

    next();
};

/**
 * Check if user has specific role(s)
 * @param {Array} roles - Array of allowed roles
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.UNAUTHORIZED,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }

        if (!roles.includes(req.user.role)) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.PERMISSION_DENIED,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }

        next();
    };
};

module.exports = {
    requireSuperAdmin,
    requireActiveUser,
    requireRole,
};
