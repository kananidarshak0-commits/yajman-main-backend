const { User, UserPermission, UserFieldPermission } = require('../models');
const bcrypt = require('bcryptjs');

/**
 * Get all users with pagination and search
 */
const getAll = async (options = {}) => {
    const { page = 1, limit = 10, search = '' } = options;
    const skip = (page - 1) * limit;

    const query = {};
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { username: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }

    const [users, totalResults] = await Promise.all([
        User.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit)),
        User.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalResults / limit);

    return {
        results: users,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages,
        totalResults,
    };
};

/**
 * Create a new user
 */
const create = async (data, createdById) => {
    // Check if username already exists
    const existingUsername = await User.findOne({ username: data.username });
    if (existingUsername) {
        const error = new Error('Username already exists');
        error.statusCode = 400;
        throw error;
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email: data.email });
    if (existingEmail) {
        const error = new Error('Email already exists');
        error.statusCode = 400;
        throw error;
    }

    const user = await User.create({
        ...data,
        createdBy: createdById,
    });

    return user;
};

/**
 * Get user by ID
 */
const getById = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Update user
 */
const update = async (userId, data) => {
    // Check if username is taken by another user
    if (data.username) {
        const existingUsername = await User.findOne({
            username: data.username,
            _id: { $ne: userId },
        });
        if (existingUsername) {
            const error = new Error('Username already exists');
            error.statusCode = 400;
            throw error;
        }
    }

    // Check if email is taken by another user
    if (data.email) {
        const existingEmail = await User.findOne({
            email: data.email,
            _id: { $ne: userId },
        });
        if (existingEmail) {
            const error = new Error('Email already exists');
            error.statusCode = 400;
            throw error;
        }
    }

    const user = await User.findByIdAndUpdate(userId, data, {
        new: true,
        runValidators: true,
    });

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Delete user and all their permissions
 */
const remove = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Delete all user permissions
    await UserPermission.deleteMany({ userId });
    await UserFieldPermission.deleteMany({ userId });
    await User.findByIdAndDelete(userId);

    return { message: 'User deleted successfully' };
};

/**
 * Reset user password
 */
const resetPassword = async (userId, newPassword) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(userId, { password: hashedPassword });

    return { message: 'Password reset successfully' };
};

/**
 * Update user status
 */
const updateStatus = async (userId, status) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { status },
        { new: true, runValidators: true }
    );

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

module.exports = {
    getAll,
    create,
    getById,
    update,
    remove,
    resetPassword,
    updateStatus,
};
