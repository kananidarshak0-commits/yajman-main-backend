const { User } = require('../models');
const { signToken } = require('../utils/jwt');

/**
 * Register a new user
 */
const register = async (userData) => {
    // Check if username already exists
    const existingUsername = await User.findOne({ username: userData.username });
    if (existingUsername) {
        const error = new Error('Username already exists');
        error.statusCode = 400;
        throw error;
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email: userData.email });
    if (existingEmail) {
        const error = new Error('Email already exists');
        error.statusCode = 400;
        throw error;
    }

    const user = await User.create(userData);
    const token = signToken({ id: user._id, role: user.role });

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    return { user: userObj, token };
};

/**
 * Login user with email and password
 */
const login = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
    }

    // Check if user is active
    if (user.status !== 'active') {
        const error = new Error('Account is inactive. Please contact administrator.');
        error.statusCode = 401;
        throw error;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
    }

    const token = signToken({ id: user._id, role: user.role });

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    return { user: userObj, token };
};

/**
 * Get current user by ID
 */
const getMe = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Logout - placeholder for any server-side cleanup
 */
const logout = async () => {
    // In a stateless JWT setup, logout is handled client-side
    // This could be extended to blacklist tokens if needed
    return { message: 'Logged out successfully' };
};

module.exports = {
    register,
    login,
    getMe,
    logout,
};
