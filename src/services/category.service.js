const ExcelJS = require('exceljs');
const { Category, Form, FormField, UserPermission, UserFieldPermission, FormData } = require('../models');

/**
 * Get all categories with form count
 */
const getAll = async (query = {}) => {
    const filter = {};
    if (query.eventId) {
        filter.eventId = query.eventId;
    }
    const categories = await Category.find(filter).populate('forms').sort({ createdAt: -1 });

    return categories.map((category) => ({
        ...category.toObject(),
        formCount: category.forms ? category.forms.length : 0,
        permissions: {
            canView: true,
            canAdd: true,
            canEdit: true,
            canDelete: true,
        },
    }));
};

/**
 * Get assigned categories for a user
 */
const getAssigned = async (userId, query = {}) => {
    // Find ALL permissions where category access is granted (both category-level and form-level)
    const allPermissions = await UserPermission.find({
        userId,
        categoryGranted: true,
    });

    // Get unique category IDs from all permissions
    const categoryIds = [...new Set(allPermissions.map((p) => p.categoryId.toString()))];

    // Create map of permissions by category ID
    // Prioritize category-level permission (formId: null) over form-level permission
    const permissionMap = {};

    allPermissions.forEach((p) => {
        const catId = p.categoryId.toString();
        // If we already have a category-level permission (formId: null) in the map, keep it.
        // If the current permission is category-level (formId: null), overwrite whatever is there.
        // If the map is empty for this category, populate it.

        const isCategoryLevel = !p.formId;
        const existing = permissionMap[catId];

        if (!existing || isCategoryLevel) {
            if (isCategoryLevel) {
                permissionMap[catId] = {
                    canView: true,
                    canAdd: p.canAdd,
                    canEdit: p.canEdit,
                    canDelete: p.canDelete,
                    isExplicit: true // Internal marker
                };
            } else if (!existing || !existing.isExplicit) {
                // Derived permission from form access - allows view, but restricted else
                permissionMap[catId] = {
                    canView: true,
                    canAdd: false,
                    canEdit: false,
                    canDelete: false,
                    isExplicit: false
                };
            }
        }
    });

    // Find permissions where form access is granted
    const formPermissions = await UserPermission.find({
        userId,
        formGranted: true,
    });
    const allowedFormIds = formPermissions.map((p) => p.formId);

    // Fetch categories and populate only allowed forms
    const catQuery = {
        _id: { $in: categoryIds },
        status: 'active',
    };
    if (query?.eventId) {
        catQuery.eventId = query.eventId;
    }

    const categories = await Category.find(catQuery)
        .populate({
            path: 'forms',
            match: { _id: { $in: allowedFormIds } },
        })
        .sort({ name: 1 });

    return categories.map((category) => ({
        ...category.toObject(),
        formCount: category.forms ? category.forms.length : 0,
        permissions: permissionMap[category._id.toString()] || {
            canView: false,
            canAdd: false,
            canEdit: false,
            canDelete: false,
        },
    }));
};

/**
 * Create a new category
 */
const create = async (data, userId) => {
    const query = { name: data.name };
    if (data.eventId) {
        query.eventId = data.eventId;
    } else {
        query.eventId = { $exists: false };
    }

    const existing = await Category.findOne(query);
    if (existing) {
        const error = new Error(data.eventId ? 'Category name already exists in this event' : 'Category name already exists');
        error.statusCode = 400;
        throw error;
    }

    const category = await Category.create({
        ...data,
        createdBy: userId,
    });

    return category;
};

/**
 * Get category by ID with its forms
 */
const getById = async (categoryId, userId, role) => {
    // If superadmin, return full category with all forms
    if (role === 'superadmin') {
        const category = await Category.findById(categoryId).populate({
            path: 'forms',
            populate: {
                path: 'fields',
                options: { sort: { orderIndex: 1 } },
            },
        });

        if (!category) {
            const error = new Error('Category not found');
            error.statusCode = 404;
            throw error;
        }

        return {
            ...category.toObject(),
            permissions: {
                canView: true,
                canAdd: true,
                canEdit: true,
                canDelete: true,
            },
        };
    }

    // For regular users, check permissions
    // For regular users, check permissions
    // Fetch all permissions for this category
    const permissions = await UserPermission.find({
        userId,
        categoryId,
        categoryGranted: true,
    });

    if (!permissions || permissions.length === 0) {
        const error = new Error('Access denied');
        error.statusCode = 403;
        throw error;
    }

    // Determine the effective permission object
    // Prioritize category-level (formId: null) if exists
    const categoryPerm = permissions.find(p => !p.formId);

    let effectivePermissions;
    if (categoryPerm) {
        effectivePermissions = {
            canView: true,
            canAdd: categoryPerm.canAdd,
            canEdit: categoryPerm.canEdit,
            canDelete: categoryPerm.canDelete,
        };
    } else {
        // Fallback: derived from form access
        effectivePermissions = {
            canView: true,
            canAdd: false,
            canEdit: false,
            canDelete: false,
        };
    }



    // Get allowed forms
    const formPermissions = await UserPermission.find({
        userId,
        categoryId,
        formGranted: true,
    });
    const allowedFormIds = formPermissions.map((p) => p.formId);

    // Fetch category giving only allowed forms
    const category = await Category.findById(categoryId).populate({
        path: 'forms',
        match: { _id: { $in: allowedFormIds } },
        populate: {
            path: 'fields',
            options: { sort: { orderIndex: 1 } },
        },
    });

    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return {
        ...category.toObject(),
        permissions: effectivePermissions,
    };
};

/**
 * Update category
 */
const update = async (categoryId, data) => {
    // Check if new name conflicts with existing category
    if (data.name) {
        const existing = await Category.findOne({
            name: data.name,
            _id: { $ne: categoryId },
        });
        if (existing) {
            const error = new Error('Category name already exists');
            error.statusCode = 400;
            throw error;
        }
    }

    const category = await Category.findByIdAndUpdate(categoryId, data, {
        new: true,
        runValidators: true,
    });

    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return category;
};

/**
 * Delete category and cascade delete all related data
 */
const remove = async (categoryId) => {
    const category = await Category.findById(categoryId);

    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    // Find all forms in this category
    const forms = await Form.find({ categoryId });
    const formIds = forms.map((f) => f._id);

    // Find all fields in these forms
    const fields = await FormField.find({ formId: { $in: formIds } });
    const fieldIds = fields.map((f) => f._id);

    // Delete all related data in order
    await FormData.deleteMany({ formId: { $in: formIds } });
    await UserFieldPermission.deleteMany({ fieldId: { $in: fieldIds } });
    await FormField.deleteMany({ formId: { $in: formIds } });
    await UserPermission.deleteMany({ categoryId });
    await Form.deleteMany({ categoryId });
    await Category.findByIdAndDelete(categoryId);

    return { message: 'Category and all related data deleted successfully' };
};

/**
 * Export all data for a category
 * @param {string} categoryId
 * @returns {Promise<ExcelJS.Workbook>}
 */
const exportData = async (categoryId) => {
    const category = await Category.findById(categoryId);
    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    console.log(category, "category")

    const forms = await Form.find({ categoryId }).populate('fields');
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Yajmaan Backend';
    workbook.lastModifiedBy = 'Yajmaan Backend';
    workbook.created = new Date();
    workbook.modified = new Date();

    for (const form of forms) {
        const worksheet = workbook.addWorksheet(form.name.substring(0, 31)); // Excel sheet names max 31 chars

        // Define columns
        const columns = [
            { header: 'ID', key: '_id', width: 25 },
            ...form.fields.map((field) => ({
                header: field.label || field.name,
                key: field.name,
                width: 20,
            })),
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Description', key: 'description', width: 25 },
            { header: 'Status', key: 'status', width: 25 },
            { header: 'Created By', key: 'createdBy', width: 25 },
            { header: 'Created At', key: 'createdAt', width: 25 },
        ];

        worksheet.columns = columns;

        // Style header row
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' },
        };

        // Fetch form data
        const formDataEntries = await FormData.find({ formId: form._id }).populate('createdBy', 'name email');

        // Add rows
        formDataEntries.forEach((entry) => {
            const rowData = {
                _id: entry._id.toString(),
                createdBy: entry.createdBy ? `${entry.createdBy.name} (${entry.createdBy.email})` : 'Unknown',
                createdAt: entry.createdAt.toISOString(),
                ...entry.data,
            };
            worksheet.addRow(rowData);
        });
    }

    // If no forms, add a default sheet
    if (forms.length === 0) {
        workbook.addWorksheet('Empty').addRow(['No forms found in this category']);
    }

    return workbook;
};

module.exports = {
    getAll,
    getAssigned,
    create,
    getById,
    update,
    remove,
    exportData,
};
