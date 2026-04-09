/**
 * Response Helper
 * Standardized API response format
 */

/**
 * Send success response
 * @param {Object} options - Response options
 * @param {Object} options.res - Express response object
 * @param {string} options.msg - Success message
 * @param {number} options.status - HTTP status code
 * @param {Object|Array} options.data - Response data
 */
const success = ({ res, msg, status = 200, data = {} }) => {
    return res.status(status).json({
        success: true,
        message: msg,
        data,
        statusCode: status,
    });
};

/**
 * Send error response
 * @param {Object} options - Response options
 * @param {Object} options.res - Express response object
 * @param {string} options.msg - Error message
 * @param {number} options.status - HTTP status code
 * @param {Array} options.errors - Validation errors (optional)
 */
const error = ({ res, msg, status = 500, errors = null }) => {
    const response = {
        success: false,
        message: msg,
        statusCode: status,
    };

    if (errors) {
        response.errors = errors;
    }

    return res.status(status).json(response);
};

module.exports = {
    success,
    error,
};
