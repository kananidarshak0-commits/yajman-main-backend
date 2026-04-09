const { z } = require('zod');

const createUserSchema = z.object({
    body: z.object({
        username: z
            .string()
            .min(3, 'Username must be at least 3 characters')
            .max(50, 'Username must not exceed 50 characters'),
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        role: z.enum(['superadmin', 'user']).optional().default('user'),
        status: z.enum(['active', 'inactive']).optional().default('active'),
    }),
});

const updateUserSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'User ID is required'),
    }),
    body: z.object({
        username: z.string().min(3).max(50).optional(),
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        role: z.enum(['superadmin', 'user']).optional(),
        status: z.enum(['active', 'inactive']).optional(),
    }),
});

const userIdSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'User ID is required'),
    }),
});

const resetPasswordSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'User ID is required'),
    }),
    body: z.object({
        password: z.string().min(6, 'Password must be at least 6 characters'),
    }),
});

const updateStatusSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'User ID is required'),
    }),
    body: z.object({
        status: z.enum(['active', 'inactive']),
    }),
});

const getUsersSchema = z.object({
    query: z.object({
        page: z.string().optional().default('1'),
        limit: z.string().optional().default('10'),
        search: z.string().optional().default(''),
    }),
});

module.exports = {
    createUserSchema,
    updateUserSchema,
    userIdSchema,
    resetPasswordSchema,
    updateStatusSchema,
    getUsersSchema,
};
