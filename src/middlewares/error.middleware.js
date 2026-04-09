const response = require('../utils/response');
const constant = require('../constants');
const logger = require('../utils/logger');

/**
 * Global error handling middleware
 */
const errorMiddleware = (err, req, res, next) => {
    logger.error(`${req.method} ${req.url} - ${err.message}`, err);

    // Don't expose internal error details
    return response.error({
        res,
        msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
        status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
    });
};

module.exports = errorMiddleware;
