const mongoose = require('mongoose');
const { FormField, Form, UserFieldPermission } = require('../models');

/**
 * Create a single form field
 */
const create = async (data) => {
    // Verify form exists
    const form = await Form.findById(data.formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Get the highest orderIndex for this form
    const formObjectId = new mongoose.Types.ObjectId(data.formId);
    const lastField = await FormField.findOne({ formId: formObjectId }).sort({ orderIndex: -1 });
    const orderIndex = data.orderIndex !== undefined ? data.orderIndex : (lastField?.orderIndex ?? 0) + 1;

    const field = await FormField.create({
        ...data,
        orderIndex,
    });

    return field;
};

/**
 * Bulk create multiple form fields
 */
const bulkCreate = async (formId, fields) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Get the highest orderIndex for this form
    const formObjectId = new mongoose.Types.ObjectId(formId);
    const lastField = await FormField.findOne({ formId: formObjectId }).sort({ orderIndex: -1 });
    let startIndex = (lastField?.orderIndex ?? 0) + 1;

    // Prepare fields with formId and orderIndex
    const fieldsToCreate = fields.map((field, index) => ({
        ...field,
        formId: formObjectId,
        orderIndex: field.orderIndex !== undefined ? field.orderIndex : startIndex + index,
    }));

    const createdFields = await FormField.insertMany(fieldsToCreate);

    return createdFields;
};

/**
 * Get all fields for a form
 */
const getByFormId = async (formId, includeInactive = false) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    const formObjectId = new mongoose.Types.ObjectId(formId);
    const query = { formId: formObjectId };
    if (!includeInactive) {
        query.isActive = true;
    }

    const fields = await FormField.find(query).sort({ orderIndex: 1 });

    return fields;
};

/**
 * Get single form field by ID
 */
const getById = async (fieldId) => {
    const field = await FormField.findById(fieldId);

    if (!field) {
        const error = new Error('Field not found');
        error.statusCode = 404;
        throw error;
    }

    return field;
};

/**
 * Update a form field
 */
const update = async (fieldId, data) => {
    const field = await FormField.findByIdAndUpdate(fieldId, data, {
        new: true,
        runValidators: true,
    });

    if (!field) {
        const error = new Error('Field not found');
        error.statusCode = 404;
        throw error;
    }

    return field;
};

/**
 * Delete a form field
 */
const remove = async (fieldId) => {
    const error = new Error('Field deletion is not allowed. Please deactivate the field instead.');
    error.statusCode = 400;
    throw error;
};

/**
 * Reorder form fields
 */
const reorder = async (fields) => {
    const updateOperations = fields.map((field) => ({
        updateOne: {
            filter: { _id: new mongoose.Types.ObjectId(field.id) },
            update: { $set: { orderIndex: field.orderIndex } },
        },
    }));

    await FormField.bulkWrite(updateOperations);

    return { message: 'Fields reordered successfully' };
};

module.exports = {
    create,
    bulkCreate,
    getByFormId,
    update,
    remove,
    reorder,
    getById,
};
