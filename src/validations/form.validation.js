const { z } = require('zod');

const createFormSchema = z.object({
    body: z.object({
        categoryId: z.string().optional(),
        name: z
            .string()
            .min(2, 'Form name must be at least 2 characters')
            .max(100, 'Form name must not exceed 100 characters'),
        description: z.string().max(500, 'Description must not exceed 500 characters').optional().default(''),
        status: z.enum(['active', 'inactive']).optional().default('active'),
        isPublic: z.boolean().optional().default(false),
        eventId: z.string().optional(),
    }),
});

const updateFormSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Form ID is required'),
    }),
    body: z.object({
        name: z
            .string()
            .min(2, 'Form name must be at least 2 characters')
            .max(100, 'Form name must not exceed 100 characters')
            .optional(),
        description: z.string().max(500, 'Description must not exceed 500 characters').optional(),
        status: z.enum(['active', 'inactive']).optional(),
        isPublic: z.boolean().optional(),
    }),
});

const formIdSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Form ID is required'),
    }),
});

const formByCategorySchema = z.object({
    params: z.object({
        categoryId: z.string().min(1, 'Category ID is required'),
    }),
});

module.exports = {
    createFormSchema,
    updateFormSchema,
    formIdSchema,
    formByCategorySchema,
};
