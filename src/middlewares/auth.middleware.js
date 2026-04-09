const { User } = require('../models');
const { verifyToken } = require('../utils/jwt');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Authentication middleware - verifies JWT and attaches user to request
 */
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.TOKEN_REQUIRED,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }

        const token = authHeader.split(' ')[1];
        let decoded;

        try {
            decoded = verifyToken(token);
        } catch (err) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.INVALID_TOKEN,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }

        // Fetch full user from database
        const user = await User.findById(decoded.id);

        if (!user) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.USER_NOT_FOUND,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }

        // Check if user is active
        if (user.status !== 'active') {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.ACCOUNT_INACTIVE,
                status: constant.STATUS_CODE.UNAUTHORIZED,
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = authMiddleware;
