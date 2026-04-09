const { Form, FormField, Category, UserPermission, UserFieldPermission, FormData } = require('../models');

/**
 * Create a new form
 */
const create = async (data, userId) => {
    // Verify category exists if provided
    if (data.categoryId) {
        const category = await Category.findById(data.categoryId);
        if (!category) {
            const error = new Error('Category not found');
            error.statusCode = 404;
            throw error;
        }
    }

    // Check if form name already exists
    const query = { name: data.name };
    if (data.categoryId) {
        query.categoryId = data.categoryId;
    } else {
        query.categoryId = { $exists: false };
        if (data.eventId) {
            query.eventId = data.eventId;
        } else {
            query.eventId = { $exists: false };
        }
    }

    const existing = await Form.findOne(query);
    if (existing) {
        let errorMsg = 'Public form name already exists';
        if (data.categoryId) errorMsg = 'Form name already exists in this category';
        else if (data.eventId) errorMsg = 'Public form name already exists in this event';

        const error = new Error(errorMsg);
        error.statusCode = 400;
        throw error;
    }

    const form = await Form.create({
        ...data,
        createdBy: userId,
    });

    return form;
};

//** Get all forms */
const getAll = async (query) => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const search = query.search || '';

    const filter = {};
    if (search) {
        filter.name = { $regex: search, $options: 'i' };
    }
    if (query.isPublic !== undefined) {
        filter.isPublic = query.isPublic === 'true';
    }
    if (query.eventId) {
        filter.eventId = query.eventId;
    }

    const forms = await Form.find(filter)
        .populate('categoryId')
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 });

    const total = await Form.countDocuments(filter);

    return {
        data: forms,
        pagination: {
            total,
            page,
            limit,
        },
    };
};

/**
 * Get form by ID with all its fields
 */
const getById = async (formId, userId, role) => {
    const form = await Form.findById(formId)
        .populate('categoryId')
        .populate({
            path: 'fields',
            options: { sort: { orderIndex: 1 } },
        });

    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // If not superadmin, check permissions
    if (role !== 'superadmin' && !form.isPublic) {
        const permission = await UserPermission.findOne({
            userId,
            formId,
            formGranted: true,
        });

        if (!permission) {
            const error = new Error('Access denied');
            error.statusCode = 403;
            throw error;
        }
    }

    // Process fields to add filter options
    const fieldsWithFilters = await Promise.all(form.fields.map(async (field) => {
        const fieldObj = field.toObject();
        let filterOptions = [];
        const effectiveFilterType = field.filterType || (['dropdown', 'radio'].includes(field.fieldType) ? 'dropdown' : 'text');

        // Logic: Provide options if it's a dropdown/radio field OR if it's a text field explicitly set to filter as dropdown
        if (['dropdown', 'radio'].includes(field.fieldType)) {
            filterOptions = field.options;
        } else if (field.fieldType === 'text' && field.filterType === 'dropdown') {
            // Get unique values from FormData for this field
            const distinctValues = await FormData.distinct(`data.${field._id}`, { formId });
            filterOptions = distinctValues.filter(val => val).sort();
        }

        return {
            ...fieldObj,
            filterOptions,
            filterType: effectiveFilterType
        };
    }));

    // Return form with enhanced fields
    const formObj = form.toObject();
    formObj.fields = fieldsWithFilters;

    return formObj;
};

/**
 * Get all forms in a category
 */
const getByCategoryId = async (categoryId, userId, role) => {
    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    let filter = { categoryId };

    // If not superadmin, add permission check
    if (role !== 'superadmin') {
        const hasCategoryAccess = await UserPermission.findOne({
            userId,
            categoryId,
            categoryGranted: true,
        });

        if (!hasCategoryAccess) {
            const error = new Error('Access denied');
            error.statusCode = 403;
            throw error;
        }

        // Get allowed forms
        const formPermissions = await UserPermission.find({
            userId,
            categoryId,
            formGranted: true,
        });
        const allowedFormIds = formPermissions.map((p) => p.formId);

        // Filter valid form IDs
        filter._id = { $in: allowedFormIds };
    }

    const forms = await Form.find(filter)
        .populate({
            path: 'fields',
            options: { sort: { orderIndex: 1 } },
        })
        .sort({ createdAt: -1 });

    return forms;
};

/**
 * Update form
 */
const update = async (formId, data) => {
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Check if new name conflicts
    if (data.name) {
        const query = {
            name: data.name,
            _id: { $ne: formId }
        };
        if (form.categoryId) {
            query.categoryId = form.categoryId;
        } else {
            query.categoryId = { $exists: false };
        }

        const existing = await Form.findOne(query);
        if (existing) {
            const error = new Error(form.categoryId ? 'Form name already exists in this category' : 'Public form name already exists');
            error.statusCode = 400;
            throw error;
        }
    }

    const updatedForm = await Form.findByIdAndUpdate(formId, data, {
        new: true,
        runValidators: true,
    });

    return updatedForm;
};

/**
 * Delete form and cascade delete all related data
 */
const remove = async (formId) => {
    const form = await Form.findById(formId);

    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Find all fields in this form
    const fields = await FormField.find({ formId });
    const fieldIds = fields.map((f) => f._id);

    // Delete all related data
    await FormData.deleteMany({ formId });
    await UserFieldPermission.deleteMany({ fieldId: { $in: fieldIds } });
    await FormField.deleteMany({ formId });
    await UserPermission.deleteMany({ formId });
    await Form.findByIdAndDelete(formId);

    return { message: 'Form and all related data deleted successfully' };
};

module.exports = {
    create,
    getAll,
    getById,
    getByCategoryId,
    update,
    remove,
};
