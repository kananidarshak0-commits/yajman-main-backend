const { z } = require('zod');

const createCategorySchema = z.object({
    body: z.object({
        name: z
            .string()
            .min(2, 'Category name must be at least 2 characters')
            .max(100, 'Category name must not exceed 100 characters'),
        description: z.string().max(500, 'Description must not exceed 500 characters').optional().default(''),
        status: z.enum(['active', 'inactive']).optional().default('active'),
        eventId: z.string().optional(),
    }),
});

const updateCategorySchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Category ID is required'),
    }),
    body: z.object({
        name: z
            .string()
            .min(2, 'Category name must be at least 2 characters')
            .max(100, 'Category name must not exceed 100 characters')
            .optional(),
        description: z.string().max(500, 'Description must not exceed 500 characters').optional(),
        status: z.enum(['active', 'inactive']).optional(),
    }),
});

const categoryIdSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Category ID is required'),
    }),
});

module.exports = {
    createCategorySchema,
    updateCategorySchema,
    categoryIdSchema,
};
