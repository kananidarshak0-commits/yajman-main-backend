const { z } = require('zod');

const fieldPermissionSchema = z.object({
    fieldId: z.string().min(1, 'Field ID is required'),
    isVisible: z.boolean().optional().default(true),
    isEditable: z.boolean().optional().default(true),
});

const formPermissionSchema = z.object({
    formId: z.string().min(1, 'Form ID is required'),
    formGranted: z.boolean().optional().default(false),
    canView: z.boolean().optional().default(false),
    canAdd: z.boolean().optional().default(false),
    canEdit: z.boolean().optional().default(false),
    canDelete: z.boolean().optional().default(false),
    canEditOwnOnly: z.boolean().optional().default(true),
    canDeleteOwnOnly: z.boolean().optional().default(true),
    fields: z.array(fieldPermissionSchema).optional().default([]),
});

const categoryPermissionSchema = z.object({
    categoryId: z.string().min(1, 'Category ID is required'),
    categoryGranted: z.boolean().optional().default(false),
    forms: z.array(formPermissionSchema).optional().default([]),
});

const assignPermissionsSchema = z.object({
    body: z.object({
        userId: z.string().min(1, 'User ID is required'),
        permissions: z.array(categoryPermissionSchema).min(0),
    }),
});

const updatePermissionsSchema = z.object({
    body: z.object({
        permissions: z
            .array(
                z.object({
                    id: z.string().min(1, 'Permission ID is required'),
                    canView: z.boolean().optional(),
                    canAdd: z.boolean().optional(),
                    canEdit: z.boolean().optional(),
                    canDelete: z.boolean().optional(),
                    canEditOwnOnly: z.boolean().optional(),
                    canDeleteOwnOnly: z.boolean().optional(),
                })
            )
            .min(1, 'At least one permission update is required'),
    }),
});

const userIdParamSchema = z.object({
    params: z.object({
        userId: z.string().min(1, 'User ID is required'),
    }),
});

const userFormPermissionSchema = z.object({
    params: z.object({
        userId: z.string().min(1, 'User ID is required'),
        formId: z.string().min(1, 'Form ID is required'),
    }),
});

const userCategoryPermissionSchema = z.object({
    params: z.object({
        userId: z.string().min(1, 'User ID is required'),
        categoryId: z.string().min(1, 'Category ID is required'),
    }),
});

module.exports = {
    assignPermissionsSchema,
    updatePermissionsSchema,
    userIdParamSchema,
    userFormPermissionSchema,
    userCategoryPermissionSchema,
};
