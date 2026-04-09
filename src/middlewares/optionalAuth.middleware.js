const { User } = require('../models');
const { verifyToken } = require('../utils/jwt');

/**
 * Optional authentication middleware - attaches user to request if token is valid,
 * but allows request to proceed if token is missing or invalid.
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const token = authHeader.split(' ')[1];
        let decoded;

        try {
            decoded = verifyToken(token);
        } catch (err) {
            return next();
        }

        const user = await User.findById(decoded.id);
        if (user && user.status === 'active') {
            req.user = user;
        }

        next();
    } catch (error) {
        // Log error but proceed
        next();
    }
};

module.exports = optionalAuth;
