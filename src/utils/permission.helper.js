const { UserPermission, UserFieldPermission, FormField, Form, Category } = require('../models');

/**
 * Check if user has access to a specific category
 * @param {string} userId - User ID
 * @param {string} categoryId - Category ID
 * @returns {Promise<boolean>}
 */
const checkCategoryAccess = async (userId, categoryId) => {
    const permission = await UserPermission.findOne({
        userId,
        categoryId,
        categoryGranted: true,
    });
    return !!permission;
};

/**
 * Check if user has access to a specific form with required action
 * @param {string} userId - User ID
 * @param {string} formId - Form ID
 * @param {string} action - Action to check: 'view', 'add', 'edit', 'delete'
 * @returns {Promise<object|null>} - Permission object or null if not allowed
 */
const checkFormAccess = async (userId, formId, action = 'view') => {
    const form = await Form.findById(formId);
    if (!form) return null;

    const permission = await UserPermission.findOne({
        userId,
        categoryId: form.categoryId,
        formId,
        formGranted: true,
    });

    if (!permission) return null;

    // Check category is also granted
    const categoryPermission = await UserPermission.findOne({
        userId,
        categoryId: form.categoryId,
        categoryGranted: true,
    });

    if (!categoryPermission) return null;

    // Check specific action permission
    const actionMap = {
        view: 'canView',
        add: 'canAdd',
        edit: 'canEdit',
        delete: 'canDelete',
    };

    const actionField = actionMap[action];
    if (actionField && !permission[actionField]) {
        return null;
    }

    return permission;
};

/**
 * Get all visible fields for a user in a specific form
 * @param {string} userId - User ID
 * @param {string} formId - Form ID
 * @returns {Promise<Array>} - Array of visible fields with editability info
 */
const getVisibleFields = async (userId, formId) => {
    // Get all active fields for this form
    const activeFields = await FormField.find({ formId, isActive: true }).sort({ orderIndex: 1 });

    // Get user's field permissions
    const fieldIds = activeFields.map((f) => f._id);
    const fieldPermissions = await UserFieldPermission.find({
        userId,
        fieldId: { $in: fieldIds },
    });

    // Create a map for quick lookup
    const permissionMap = {};
    fieldPermissions.forEach((fp) => {
        permissionMap[fp.fieldId.toString()] = fp;
    });

    // Filter and enrich fields with user-specific permissions
    const visibleFields = activeFields
        .filter((field) => {
            const permission = permissionMap[field._id.toString()];
            // If no explicit permission exists, field is visible by default
            return !permission || permission.isVisible;
        })
        .map((field) => {
            const permission = permissionMap[field._id.toString()];
            return {
                ...field.toObject(),
                userCanEdit: permission ? permission.isEditable : (field.isEditable !== false),
            };
        });

    return visibleFields;
};

/**
 * Get editable field IDs for a user in a specific form
 * @param {string} userId - User ID
 * @param {string} formId - Form ID
 * @returns {Promise<Array>} - Array of editable field IDs
 */
const getEditableFieldIds = async (userId, formId) => {
    const visibleFields = await getVisibleFields(userId, formId);
    return visibleFields.filter((f) => f.userCanEdit).map((f) => f._id.toString());
};

/**
 * Get field IDs that are visible for a user
 * @param {string} userId - User ID
 * @param {string} formId - Form ID
 * @returns {Promise<Array>} - Array of visible field IDs
 */
const getVisibleFieldIds = async (userId, formId) => {
    const visibleFields = await getVisibleFields(userId, formId);
    return visibleFields.map((f) => f._id.toString());
};

/**
 * Filter data object to include only visible fields
 * @param {object} data - Data object with field values
 * @param {Array} visibleFields - Array of visible field objects
 * @returns {object} - Filtered data object
 */
const filterDataByVisibleFields = (data, visibleFields) => {
    const visibleFieldLabels = visibleFields.map((f) => f.label);
    const filteredData = {};

    for (const key of Object.keys(data)) {
        if (visibleFieldLabels.includes(key)) {
            filteredData[key] = data[key];
        }
    }

    return filteredData;
};

/**
 * Get user's accessible categories with their forms
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Array of categories with forms
 */
const getUserAccessibleCategories = async (userId) => {
    // Get all category permissions where categoryGranted is true
    const categoryPermissions = await UserPermission.find({
        userId,
        categoryGranted: true,
        formId: null, // Category-level permission only
    }).populate('categoryId');

    // Get form permissions for this user
    const formPermissions = await UserPermission.find({
        userId,
        formGranted: true,
        formId: { $ne: null },
    }).populate('formId');

    // Group forms by category
    const categoryMap = {};
    categoryPermissions.forEach((cp) => {
        if (cp.categoryId) {
            categoryMap[cp.categoryId._id.toString()] = {
                ...cp.categoryId.toObject(),
                forms: [],
            };
        }
    });

    formPermissions.forEach((fp) => {
        if (fp.formId && categoryMap[fp.categoryId.toString()]) {
            categoryMap[fp.categoryId.toString()].forms.push({
                ...fp.formId.toObject(),
                permissions: {
                    canView: fp.canView,
                    canAdd: fp.canAdd,
                    canEdit: fp.canEdit,
                    canDelete: fp.canDelete,
                    canEditOwnOnly: fp.canEditOwnOnly,
                    canDeleteOwnOnly: fp.canDeleteOwnOnly,
                },
            });
        }
    });

    return Object.values(categoryMap);
};

/**
 * Check if user can modify a specific record (for canEditOwnOnly/canDeleteOwnOnly)
 * @param {string} userId - User ID
 * @param {string} recordCreatedBy - ID of user who created the record
 * @param {boolean} ownOnly - Whether user can only modify own records
 * @returns {boolean}
 */
const canModifyRecord = (userId, recordCreatedBy, ownOnly) => {
    if (!ownOnly) return true;
    return userId.toString() === recordCreatedBy.toString();
};

module.exports = {
    checkCategoryAccess,
    checkFormAccess,
    getVisibleFields,
    getEditableFieldIds,
    getVisibleFieldIds,
    filterDataByVisibleFields,
    getUserAccessibleCategories,
    canModifyRecord,
};
