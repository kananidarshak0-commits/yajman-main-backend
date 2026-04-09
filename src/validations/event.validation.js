const { z } = require('zod');

const createEventSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Event name is required').max(100, 'Event name must not exceed 100 characters'),
        description: z.string().optional().default(''),
        status: z.enum(['active', 'inactive']).optional().default('active'),
    }),
});

module.exports = {
    createEventSchema,
};
