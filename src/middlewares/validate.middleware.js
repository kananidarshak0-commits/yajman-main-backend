const response = require('../utils/response');
const constant = require('../constants');

/**
 * Zod validation middleware
 * @param {Object} schema - Zod schema object
 */
const validate = (schema) => (req, res, next) => {
    try {
        // const result = schema.safeParse({
        //     body: req.body,
        //     query: req.query,
        //     params: req.params,
        // });

        // if (!result.success) {
        //     const errors = result.error.errors?.map((err) => ({
        //         field: err.path.join('.'),
        //         message: err.message,
        //     }));

        //     return response.error({
        //         res,
        //         msg: constant.ERROR_MSGS.VALIDATION_ERROR,
        //         status: constant.STATUS_CODE.BAD_REQUEST,
        //         errors,
        //     });
        // }

        // // Replace req properties with parsed data
        // if (result.data.body) req.body = result.data.body;
        // if (result.data.query) req.query = result.data.query;
        // if (result.data.params) req.params = result.data.params;

        next();
    } catch (error) {
        console.error('Validation Middleware Error:', error);
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = validate;
