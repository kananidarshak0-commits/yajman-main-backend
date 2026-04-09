const { UserPermission, UserFieldPermission, Category, Form, FormField, User } = require('../models');

/**
 * Assign permissions to a user (replaces all existing permissions)
 */
const assign = async (userId, permissions) => {
    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Delete existing permissions for this user
    await UserPermission.deleteMany({ userId });
    await UserFieldPermission.deleteMany({ userId });

    const permissionRecords = [];
    const fieldPermissionRecords = [];

    for (const catPerm of permissions) {
        // Create category-level permission
        permissionRecords.push({
            userId,
            categoryId: catPerm.categoryId,
            categoryGranted: catPerm.categoryGranted || false,
            formId: null,
            formGranted: false,
            canView: false,
            canAdd: false,
            canEdit: false,
            canDelete: false,
            canEditOwnOnly: true,
            canDeleteOwnOnly: true,
        });

        // If category is granted, process forms
        if (catPerm.categoryGranted && catPerm.forms) {
            for (const formPerm of catPerm.forms) {
                // Create form-level permission
                permissionRecords.push({
                    userId,
                    categoryId: catPerm.categoryId,
                    formId: formPerm.formId,
                    categoryGranted: true,
                    formGranted: formPerm.formGranted || false,
                    canView: formPerm.canView || false,
                    canAdd: formPerm.canAdd || false,
                    canEdit: formPerm.canEdit || false,
                    canDelete: formPerm.canDelete || false,
                    canEditOwnOnly: formPerm.canEditOwnOnly !== undefined ? formPerm.canEditOwnOnly : true,
                    canDeleteOwnOnly: formPerm.canDeleteOwnOnly !== undefined ? formPerm.canDeleteOwnOnly : true,
                });

                // Process field permissions
                if (formPerm.fields) {
                    for (const fieldPerm of formPerm.fields) {
                        fieldPermissionRecords.push({
                            userId,
                            fieldId: fieldPerm.fieldId,
                            isVisible: fieldPerm.isVisible !== undefined ? fieldPerm.isVisible : true,
                            isEditable: fieldPerm.isEditable !== undefined ? fieldPerm.isEditable : true,
                        });
                    }
                }
            }
        }
    }

    // Insert all permissions
    if (permissionRecords.length > 0) {
        await UserPermission.insertMany(permissionRecords);
    }
    if (fieldPermissionRecords.length > 0) {
        await UserFieldPermission.insertMany(fieldPermissionRecords);
    }

    return { message: 'Permissions assigned successfully' };
};

/**
 * Get all permissions for a user (hierarchical structure)
 */
const getUserPermissions = async (userId) => {
    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    const permissions = await UserPermission.find({ userId })
        .populate('categoryId')
        .populate('formId');

    const fieldPermissions = await UserFieldPermission.find({ userId }).populate('fieldId');

    // Build hierarchical structure
    const categoryMap = {};

    // First pass: collect category-level permissions
    permissions
        .filter((p) => p.formId === null)
        .forEach((p) => {
            if (p.categoryId) {
                categoryMap[p.categoryId._id.toString()] = {
                    category: p.categoryId,
                    categoryGranted: p.categoryGranted,
                    forms: [],
                };
            }
        });

    // Second pass: collect form-level permissions
    permissions
        .filter((p) => p.formId !== null)
        .forEach((p) => {
            const catId = p.categoryId?._id?.toString() || p.categoryId?.toString();
            if (catId && categoryMap[catId]) {
                const formData = {
                    form: p.formId,
                    formGranted: p.formGranted,
                    canView: p.canView,
                    canAdd: p.canAdd,
                    canEdit: p.canEdit,
                    canDelete: p.canDelete,
                    canEditOwnOnly: p.canEditOwnOnly,
                    canDeleteOwnOnly: p.canDeleteOwnOnly,
                    fields: [],
                };

                // Add field permissions for this form
                if (p.formId) {
                    const formFieldPermissions = fieldPermissions.filter(
                        (fp) => fp.fieldId && fp.fieldId.formId?.toString() === p.formId._id.toString()
                    );
                    formData.fields = formFieldPermissions.map((fp) => ({
                        field: fp.fieldId,
                        isVisible: fp.isVisible,
                        isEditable: fp.isEditable,
                    }));
                }

                categoryMap[catId].forms.push(formData);
            }
        });

    return Object.values(categoryMap);
};

/**
 * Get accessible categories for a user (for sidebar navigation)
 */
const getUserCategories = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Get category permissions where granted
    const categoryPermissions = await UserPermission.find({
        userId,
        categoryGranted: true,
        formId: null,
    }).populate('categoryId');

    // Get form permissions where granted
    const formPermissions = await UserPermission.find({
        userId,
        formGranted: true,
        formId: { $ne: null },
    }).populate('formId');

    // Build category -> forms structure
    const categories = [];
    for (const cp of categoryPermissions) {
        if (!cp.categoryId) continue;

        const catForms = formPermissions
            .filter(
                (fp) =>
                    fp.categoryId.toString() === cp.categoryId._id.toString() && fp.formId && fp.formId.status === 'active'
            )
            .map((fp) => ({
                _id: fp.formId._id,
                name: fp.formId.name,
                description: fp.formId.description,
                permissions: {
                    canView: fp.canView,
                    canAdd: fp.canAdd,
                    canEdit: fp.canEdit,
                    canDelete: fp.canDelete,
                },
            }));

        if (cp.categoryId.status === 'active') {
            categories.push({
                _id: cp.categoryId._id,
                name: cp.categoryId.name,
                description: cp.categoryId.description,
                forms: catForms,
            });
        }
    }

    return categories;
};

/**
 * Get specific form permission for a user
 */
const getFormPermission = async (userId, formId) => {
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    const permission = await UserPermission.findOne({
        userId,
        formId,
    });

    if (!permission) {
        return null;
    }

    // Get field permissions
    const fields = await FormField.find({ formId, isActive: true }).sort({ orderIndex: 1 });
    const fieldIds = fields.map((f) => f._id);

    const fieldPermissions = await UserFieldPermission.find({
        userId,
        fieldId: { $in: fieldIds },
    });

    const fieldPermMap = {};
    fieldPermissions.forEach((fp) => {
        fieldPermMap[fp.fieldId.toString()] = fp;
    });

    const fieldsWithPermissions = fields.map((field) => {
        const fp = fieldPermMap[field._id.toString()];
        return {
            ...field.toObject(),
            isVisible: fp ? fp.isVisible : true,
            isEditable: fp ? fp.isEditable : (field.isEditable !== false),
        };
    });

    return {
        form,
        permissions: {
            canView: permission.canView,
            canAdd: permission.canAdd,
            canEdit: permission.canEdit,
            canDelete: permission.canDelete,
            canEditOwnOnly: permission.canEditOwnOnly,
            canDeleteOwnOnly: permission.canDeleteOwnOnly,
        },
        fields: fieldsWithPermissions,
    };
};

/**
 * Update specific permissions
 */
const update = async (permissions) => {
    const updateOperations = permissions.map((perm) => ({
        updateOne: {
            filter: { _id: perm.id },
            update: {
                $set: {
                    ...(perm.canView !== undefined && { canView: perm.canView }),
                    ...(perm.canAdd !== undefined && { canAdd: perm.canAdd }),
                    ...(perm.canEdit !== undefined && { canEdit: perm.canEdit }),
                    ...(perm.canDelete !== undefined && { canDelete: perm.canDelete }),
                    ...(perm.canEditOwnOnly !== undefined && { canEditOwnOnly: perm.canEditOwnOnly }),
                    ...(perm.canDeleteOwnOnly !== undefined && { canDeleteOwnOnly: perm.canDeleteOwnOnly }),
                },
            },
        },
    }));

    await UserPermission.bulkWrite(updateOperations);

    return { message: 'Permissions updated successfully' };
};

/**
 * Delete all permissions for a user
 */
const deleteAll = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    await UserPermission.deleteMany({ userId });
    await UserFieldPermission.deleteMany({ userId });

    return { message: 'All permissions deleted successfully' };
};

/**
 * Delete permissions for a specific category
 */
const deleteCategory = async (userId, categoryId) => {
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Get forms in this category to find field permissions to delete
    const forms = await Form.find({ categoryId });
    const formIds = forms.map((f) => f._id);
    const fields = await FormField.find({ formId: { $in: formIds } });
    const fieldIds = fields.map((f) => f._id);

    // Delete permissions
    await UserPermission.deleteMany({ userId, categoryId });
    await UserFieldPermission.deleteMany({ userId, fieldId: { $in: fieldIds } });

    return { message: 'Category permissions deleted successfully' };
};

module.exports = {
    assign,
    getUserPermissions,
    getUserCategories,
    getFormPermission,
    update,
    deleteAll,
    deleteCategory,
};
