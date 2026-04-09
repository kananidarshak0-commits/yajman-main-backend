const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const { FormData, Form, FormField, UserPermission, UserFieldPermission } = require('../models');
const { validateFormData, sanitizeFormData, filterEditableData } = require('../utils/validation.helper');
const { getVisibleFields, canModifyRecord } = require('../utils/permission.helper');

/**
 * Get all form data entries with permission filtering
 */
const getAll = async (formId, userId, userRole, queryParams) => {
    // Convert formId to ObjectId for robust matching
    const formObjectId = mongoose.Types.ObjectId.isValid(formId) ? new mongoose.Types.ObjectId(formId) : null;

    // Verify form exists
    const form = await Form.findById(formId).populate('categoryId');
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    let permission = null;

    // Superadmin bypasses permission checks
    if (userRole !== 'superadmin') {
        // If it's a public form, allow viewing
        if (form.isPublic) {
            permission = { canView: true, canAdd: true, canEdit: false, canDelete: false };
        } else {
            // Check category and form permissions
            if (form.categoryId) {
                const categoryPermission = await UserPermission.findOne({
                    userId,
                    categoryId: form.categoryId._id,
                    categoryGranted: true,
                });

                if (!categoryPermission) {
                    const error = new Error('You do not have access to this category');
                    error.statusCode = 403;
                    throw error;
                }
            }

            permission = await UserPermission.findOne({
                userId,
                formId,
                formGranted: true,
                canView: true,
            });

            if (!permission) {
                const error = new Error('You do not have permission to view data in this form');
                error.statusCode = 403;
                throw error;
            }
        }
    }

    // Get visible fields for user
    let visibleFields;
    if (userRole === 'superadmin') {
        visibleFields = await FormField.find({ formId: formObjectId, isActive: true }).sort({ orderIndex: 1 });
        visibleFields = visibleFields.map((f) => ({ ...f.toObject(), userCanEdit: true }));
    } else {
        visibleFields = await getVisibleFields(userId, formId);
    }

    // Build query
    let query = { formId: formObjectId };

    // Fetch all fields for this form once for administrative view
    const allFields = await FormField.find({ formId: formObjectId });
    const inactiveFieldIds = allFields.filter(f => !f.isActive).map(f => f._id.toString());

    // Apply filters from query params
    if (queryParams) {
        Object.keys(queryParams).forEach(key => {
            const match = key.match(/^filters\[(.+)\]$/);
            if (match) {
                const fieldId = match[1];
                const value = queryParams[key];

                if (value !== undefined && value !== '') {
                    query[`data.${fieldId}`] = value;
                }
            }
        });
    }

    // Pagination
    const page = Number(queryParams?.page) || 1;
    const limit = Number(queryParams?.limit) || 10;
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const total = await FormData.countDocuments(query);
    const data = await FormData.find(query)
        .populate('createdBy', 'username name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    // Filter and format data
    const visibleFieldIdsSet = new Set(visibleFields.map((f) => f._id.toString()));

    const filteredData = data.map((record) => {
        const filteredRecordData = [];
        const rawData = record.data;
        const dataObj = (rawData && typeof rawData.toJSON === 'function')
            ? rawData.toJSON()
            : (rawData || {});

        // Loop through visible fields
        visibleFields.forEach(field => {
            const key = field._id.toString();
            if (dataObj[key] !== undefined) {
                filteredRecordData.push({
                    fieldId: key,
                    label: field.label,
                    value: dataObj[key],
                });
            }
        });

        // For superadmin, append orphaned fields
        if (userRole === 'superadmin') {
            Object.keys(dataObj).forEach(key => {
                if (!visibleFieldIdsSet.has(key) && !inactiveFieldIds.includes(key)) {
                    filteredRecordData.push({
                        fieldId: key,
                        label: 'Deleted Field',
                        value: dataObj[key],
                    });
                }
            });
        }

        // Calculate row-level permissions
        let canEditRecord = false;
        let canDeleteRecord = false;

        if (userRole === 'superadmin') {
            canEditRecord = true;
            canDeleteRecord = true;
        } else if (permission) {
            const creatorId = record.createdBy ? record.createdBy._id : null;
            const isOwn = creatorId && userId && userId.toString() === creatorId.toString();

            canEditRecord = isOwn
                ? (permission.canEdit || permission.canEditOwnOnly)
                : (permission.canEdit && !permission.canEditOwnOnly);

            canDeleteRecord = isOwn
                ? (permission.canDelete || permission.canDeleteOwnOnly)
                : (permission.canDelete && !permission.canDeleteOwnOnly);
        }

        // Handle anonymous creator in response
        const creator = record.createdBy ? record.createdBy : { username: 'Anonymous', name: 'Unknown User' };

        return {
            _id: record._id.toString(),
            formId: record.formId.toString(),
            data: filteredRecordData,
            createdBy: creator,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
            permissions: {
                canEdit: canEditRecord,
                canDelete: canDeleteRecord
            }
        };
    });

    // Build permissions response
    const permissionsResponse =
        userRole === 'superadmin'
            ? { canView: true, canAdd: true, canEdit: true, canDelete: true }
            : {
                canView: permission?.canView || false,
                canAdd: permission?.canAdd || false,
                canEdit: permission?.canEdit || false,
                canDelete: permission?.canDelete || false,
            };

    return {
        data: filteredData,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        },
        visibleFields: visibleFields.map((f) => ({
            _id: f._id.toString(),
            label: f.label,
            fieldType: f.fieldType,
            isEditable: f.userCanEdit,
            isRequired: f.isRequired,
            isActive: f.isActive,
            options: f.options,
        })),
        permissions: permissionsResponse,
    };
};

/**
 * Get single form data record
 */
const getById = async (formId, dataId, userId, userRole) => {
    const formObjectId = mongoose.Types.ObjectId.isValid(formId) ? new mongoose.Types.ObjectId(formId) : null;
    const dataObjectId = mongoose.Types.ObjectId.isValid(dataId) ? new mongoose.Types.ObjectId(dataId) : null;

    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Get the record
    const record = await FormData.findOne({ _id: dataObjectId, formId: formObjectId })
        .populate('createdBy', 'username name email');

    if (!record) {
        const error = new Error('Record not found');
        error.statusCode = 404;
        throw error;
    }

    let permission = null;

    // Check permissions for non-superadmin
    if (userRole !== 'superadmin') {
        if (form.isPublic) {
            permission = { canView: true, canAdd: true, canEdit: false, canDelete: false };
        } else {
            permission = await UserPermission.findOne({
                userId,
                formId,
                formGranted: true,
                canView: true,
            });

            if (!permission) {
                const error = new Error('You do not have permission to view this record');
                error.statusCode = 403;
                throw error;
            }
        }
    }

    // Get visible fields
    let visibleFields;
    if (userRole === 'superadmin') {
        visibleFields = await FormField.find({ formId: formObjectId, isActive: true }).sort({ orderIndex: 1 });
        visibleFields = visibleFields.map((f) => ({ ...f.toObject(), userCanEdit: true }));
    } else {
        visibleFields = await getVisibleFields(userId, formId);
    }

    // Filter data
    const visibleFieldIdsSet = new Set(visibleFields.map((f) => f._id.toString()));
    const filteredData = [];

    const rawData = record.data;
    const dataObj = (rawData && typeof rawData.toJSON === 'function')
        ? rawData.toJSON()
        : (rawData || {});

    // Add visible fields
    visibleFields.forEach(field => {
        const key = field._id.toString();
        if (dataObj[key] !== undefined) {
            filteredData.push({
                fieldId: key,
                label: field.label,
                value: dataObj[key],
            });
        }
    });

    // Fetch all fields for this form once for orphans
    const allFields = await FormField.find({ formId: formObjectId });
    const inactiveFieldIds = allFields.filter(f => !f.isActive).map(f => f._id.toString());

    // Add orphaned fields for superadmin
    if (userRole === 'superadmin') {
        Object.keys(dataObj).forEach(key => {
            if (!visibleFieldIdsSet.has(key) && !inactiveFieldIds.includes(key)) {
                filteredData.push({
                    fieldId: key,
                    label: 'Deleted Field',
                    value: dataObj[key],
                });
            }
        });
    }

    // Calculate permissions
    let canEditRecord = false;
    let canDeleteRecord = false;

    if (userRole === 'superadmin') {
        canEditRecord = true;
        canDeleteRecord = true;
    } else if (permission) {
        const creatorId = record.createdBy ? record.createdBy._id : null;
        const isOwn = creatorId && userId && userId.toString() === creatorId.toString();

        canEditRecord = isOwn
            ? (permission.canEdit || permission.canEditOwnOnly)
            : (permission.canEdit && !permission.canEditOwnOnly);

        canDeleteRecord = isOwn
            ? (permission.canDelete || permission.canDeleteOwnOnly)
            : (permission.canDelete && !permission.canDeleteOwnOnly);
    }

    // Handle anonymous creator in response
    const creator = record.createdBy ? record.createdBy : { username: 'Anonymous', name: 'Unknown User' };

    return {
        _id: record._id.toString(),
        formId: record.formId.toString(),
        data: filteredData,
        createdBy: creator,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        permissions: {
            canEdit: canEditRecord,
            canDelete: canDeleteRecord
        }
    };
};

/**
 * Create new form data entry
 */
const create = async (formId, data, userId, userRole) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Check permissions for non-superadmin
    if (userRole !== 'superadmin') {
        const permission = await UserPermission.findOne({
            userId,
            formId,
            formGranted: true,
            canAdd: true,
        });

        if (!permission) {
            // Check if it's a public form
            if (!form.isPublic) {
                const error = new Error('You do not have permission to add data to this form');
                error.statusCode = 403;
                throw error;
            }
        }
    }

    // Get active fields
    const fields = await FormField.find({ formId, isActive: true });

    // Sanitize data
    const sanitizedData = sanitizeFormData(data, fields);

    // Validate data
    const validation = validateFormData(sanitizedData, fields);
    if (!validation.isValid) {
        const error = new Error('Validation failed');
        error.statusCode = 400;
        error.errors = validation.errors;
        throw error;
    }

    // Create record
    const record = await FormData.create({
        formId,
        data: sanitizedData,
        createdBy: userId || null, // Allow anonymous
    });

    return record;
};

/**
 * Update form data entry
 */
const update = async (formId, dataId, data, userId, userRole) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Get the record
    const record = await FormData.findOne({ _id: dataId, formId });
    if (!record) {
        const error = new Error('Record not found');
        error.statusCode = 404;
        throw error;
    }

    let permission = null;

    // Check permissions for non-superadmin
    if (userRole !== 'superadmin') {
        permission = await UserPermission.findOne({
            userId,
            formId,
            formGranted: true,
        });

        if (!permission) {
            const error = new Error('You do not have permission to edit data in this form');
            error.statusCode = 403;
            throw error;
        }

        const creatorId = record.createdBy ? record.createdBy.toString() : null;
        const isOwn = creatorId && userId && creatorId === userId.toString();
        const canEdit = isOwn
            ? (permission.canEdit || permission.canEditOwnOnly)
            : (permission.canEdit && !permission.canEditOwnOnly);

        if (!canEdit) {
            const error = new Error(isOwn ? 'You do not have permission to edit this record' : 'You can only edit records you created');
            error.statusCode = 403;
            throw error;
        }
    }

    // Get active fields
    const fields = await FormField.find({ formId, isActive: true });

    // Get editable fields for user
    let editableFieldIds;
    if (userRole === 'superadmin') {
        editableFieldIds = fields.map((f) => f._id.toString());
    } else {
        const visibleFields = await getVisibleFields(userId, formId);
        editableFieldIds = visibleFields.filter((f) => f.userCanEdit).map((f) => f._id.toString());
    }

    // Filter to only editable fields
    const filteredData = filterEditableData(data, editableFieldIds);

    // Validate the filtered data
    const editableFields = fields.filter((f) => editableFieldIds.includes(f._id.toString()));
    const validation = validateFormData(filteredData, editableFields);
    if (!validation.isValid) {
        const error = new Error('Validation failed');
        error.statusCode = 400;
        error.errors = validation.errors;
        throw error;
    }

    // Merge with existing data
    const updatedData = { ...record.data, ...filteredData };

    // Update record
    const updatedRecord = await FormData.findByIdAndUpdate(
        dataId,
        { data: updatedData },
        { new: true }
    ).populate('createdBy', 'username name email');

    return updatedRecord;
};

/**
 * Delete form data entry
 */
const remove = async (formId, dataId, userId, userRole) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Get the record
    const record = await FormData.findOne({ _id: dataId, formId });
    if (!record) {
        const error = new Error('Record not found');
        error.statusCode = 404;
        throw error;
    }

    // Check permissions for non-superadmin
    if (userRole !== 'superadmin') {
        const permission = await UserPermission.findOne({
            userId,
            formId,
            formGranted: true,
        });

        if (!permission) {
            const error = new Error('You do not have permission to delete data from this form');
            error.statusCode = 403;
            throw error;
        }

        const creatorId = record.createdBy ? record.createdBy.toString() : null;
        const isOwn = creatorId && userId && creatorId === userId.toString();
        const canDelete = isOwn
            ? (permission.canDelete || permission.canDeleteOwnOnly)
            : (permission.canDelete && !permission.canDeleteOwnOnly);

        if (!canDelete) {
            const error = new Error(isOwn ? 'You do not have permission to delete this record' : 'You can only delete records you created');
            error.statusCode = 403;
            throw error;
        }
    }

    await FormData.findByIdAndDelete(dataId);

    return { message: 'Record deleted successfully' };
};

/**
 * Export form data to PDF
 */
const exportPDF = async (formId, selectedFields, userId, userRole) => {
    // Verify form exists
    const form = await Form.findById(formId);
    if (!form) {
        const error = new Error('Form not found');
        error.statusCode = 404;
        throw error;
    }

    // Permission check
    if (userRole !== 'superadmin') {
        const error = new Error('Only superadmins can export data');
        error.statusCode = 403;
        throw error;
    }

    // Get all fields to manage labels and mapping
    const allFields = await FormField.find({ formId });
    const fieldMap = {};
    allFields.forEach(f => {
        fieldMap[f._id.toString()] = f.label || f.name;
    });

    // Get the data
    const records = await FormData.find({ formId }).sort({ createdAt: -1 });

    // Create PDF
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: [288, 216], // 4x3 inches at 72 DPI
                margin: 20
            });

            let buffers = [];
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            records.forEach((record, index) => {
                const dataObj = record.data;
                const recordData = (dataObj && typeof dataObj.toJSON === 'function')
                    ? dataObj.toJSON()
                    : (dataObj || {});

                Object.keys(selectedFields).forEach(fieldId => {
                    if (selectedFields[fieldId] === true && recordData[fieldId] !== undefined) {
                        const label = fieldMap[fieldId] || 'Unknown Field';
                        const value = recordData[fieldId];
                        doc.fontSize(10).text(`${label} : ${value}`);
                    }
                });

                if (index < records.length - 1) {
                    doc.moveDown();
                }
            });

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    exportPDF,
};
