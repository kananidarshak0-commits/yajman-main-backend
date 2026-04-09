const { z } = require('zod');

const validFieldTypes = ['text', 'number', 'email', 'date', 'dropdown', 'radio', 'checkbox', 'textarea', 'file'];

const validationRulesSchema = z
    .object({
        minLength: z.number().nullable().optional(),
        maxLength: z.number().nullable().optional(),
        min: z.number().nullable().optional(),
        max: z.number().nullable().optional(),
        pattern: z.string().nullable().optional(),
    })
    .optional();

const fieldSchema = z.object({
    label: z
        .string()
        .min(1, 'Field label is required')
        .max(100, 'Field label must not exceed 100 characters'),
    fieldType: z.enum(validFieldTypes, { errorMap: () => ({ message: 'Invalid field type' }) }),
    isRequired: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
    isEditable: z.boolean().optional().default(true),
    options: z.array(z.string()).optional().default([]),
    defaultValue: z.string().optional().default(''),
    filterType: z.enum(['text', 'dropdown', 'date', 'date_range']).nullable().optional(),
    filterOptions: z.array(z.string()).optional().default([]),
    validationRules: validationRulesSchema,
    orderIndex: z.number().optional().default(0),
});

const createFieldSchema = z.object({
    body: z.object({
        formId: z.string().min(1, 'Form ID is required'),
        ...fieldSchema.shape,
    }),
});

const bulkCreateFieldsSchema = z.object({
    body: z.object({
        formId: z.string().min(1, 'Form ID is required'),
        fields: z.array(fieldSchema).min(1, 'At least one field is required'),
    }),
});

const updateFieldSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Field ID is required'),
    }),
    body: z.object({
        label: z.string().min(1, 'Field label is required').max(100).optional(),
        fieldType: z.enum(validFieldTypes).optional(),
        isRequired: z.boolean().optional(),
        isActive: z.boolean().optional(),
        isEditable: z.boolean().optional(),
        options: z.array(z.string()).optional(),
        defaultValue: z.string().optional(),
        filterType: z.enum(['text', 'dropdown', 'date', 'date_range']).nullable().optional(),
        filterOptions: z.array(z.string()).optional(),
        validationRules: validationRulesSchema,
        orderIndex: z.number().optional(),
    }),
});

const fieldIdSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Field ID is required'),
    }),
});

const fieldsByFormSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
    }),
});

const reorderFieldsSchema = z.object({
    body: z.object({
        fields: z
            .array(
                z.object({
                    id: z.string().min(1, 'Field ID is required'),
                    orderIndex: z.number().min(0, 'Order index must be non-negative'),
                })
            )
            .min(1, 'At least one field is required'),
    }),
});

module.exports = {
    createFieldSchema,
    bulkCreateFieldsSchema,
    updateFieldSchema,
    fieldIdSchema,
    fieldsByFormSchema,
    reorderFieldsSchema,
};
