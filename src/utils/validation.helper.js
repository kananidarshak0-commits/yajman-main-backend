/**
 * Validate a single field value against its rules
 * @param {any} value - The value to validate
 * @param {object} field - The field definition object
 * @returns {object} - { isValid: boolean, error: string | null }
 */
const validateFieldValue = (value, field) => {
    const { label, fieldType, isRequired, validationRules } = field;

    // Check required field
    if (isRequired && (value === undefined || value === null || value === '')) {
        return { isValid: false, error: `${label} is required` };
    }

    // Skip validation if value is empty and not required
    if (value === undefined || value === null || value === '') {
        return { isValid: true, error: null };
    }

    // Type-specific validation
    switch (fieldType) {
        case 'email':
            const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            if (!emailRegex.test(value)) {
                return { isValid: false, error: `${label} must be a valid email` };
            }
            break;

        case 'number':
            if (isNaN(Number(value))) {
                return { isValid: false, error: `${label} must be a number` };
            }
            if (validationRules?.min !== null && Number(value) < validationRules.min) {
                return { isValid: false, error: `${label} must be at least ${validationRules.min}` };
            }
            if (validationRules?.max !== null && Number(value) > validationRules.max) {
                return { isValid: false, error: `${label} must not exceed ${validationRules.max}` };
            }
            break;

        case 'text':
        case 'textarea':
            if (typeof value !== 'string') {
                return { isValid: false, error: `${label} must be a string` };
            }
            if (validationRules && validationRules.minLength !== null && validationRules.minLength !== undefined && value.length < validationRules.minLength) {
                return { isValid: false, error: `${label} must be at least ${validationRules.minLength} characters` };
            }
            if (validationRules && validationRules.maxLength !== null && validationRules.maxLength !== undefined && value.length > validationRules.maxLength) {
                return { isValid: false, error: `${label} must not exceed ${validationRules.maxLength} characters` };
            }
            if (validationRules?.pattern) {
                const regex = new RegExp(validationRules.pattern);
                if (!regex.test(value)) {
                    return { isValid: false, error: `${label} format is invalid` };
                }
            }
            break;

        case 'date':
            const dateValue = new Date(value);
            if (isNaN(dateValue.getTime())) {
                return { isValid: false, error: `${label} must be a valid date` };
            }
            break;

        case 'dropdown':
        case 'radio':
            if (field.options && field.options.length > 0) {
                if (!field.options.includes(value)) {
                    return { isValid: false, error: `${label} must be one of: ${field.options.join(', ')}` };
                }
            }
            break;

        case 'checkbox':
            if (!Array.isArray(value) && typeof value !== 'boolean') {
                return { isValid: false, error: `${label} must be a boolean or array` };
            }
            if (Array.isArray(value) && field.options && field.options.length > 0) {
                const invalidOptions = value.filter((v) => !field.options.includes(v));
                if (invalidOptions.length > 0) {
                    return { isValid: false, error: `${label} contains invalid options: ${invalidOptions.join(', ')}` };
                }
            }
            break;

        case 'file':
            // File validation would typically be handled at upload time
            break;
    }

    return { isValid: true, error: null };
};

/**
 * Validate complete form data against form fields
 * @param {object} data - The data object to validate
 * @param {Array} fields - Array of field definitions
 * @returns {object} - { isValid: boolean, errors: Array }
 */
const validateFormData = (data, fields) => {
    const errors = [];

    for (const field of fields) {
        const fieldId = field._id.toString();
        const value = data[fieldId];
        const result = validateFieldValue(value, field);

        if (!result.isValid) {
            errors.push({
                field: fieldId,
                label: field.label,
                message: result.error,
            });
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Sanitize form data - remove fields that don't exist in form definition
 * @param {object} data - The data object to sanitize
 * @param {Array} fields - Array of field definitions
 * @returns {object} - Sanitized data object
 */
const sanitizeFormData = (data, fields) => {
    const fieldIds = fields.map((f) => f._id.toString());
    const sanitized = {};

    for (const key of Object.keys(data)) {
        if (fieldIds.includes(key)) {
            sanitized[key] = data[key];
        }
    }

    return sanitized;
};

/**
 * Filter data to only include editable fields
 * @param {object} data - The data object to filter
 * @param {Array} editableFields - Array of editable field labels
 * @returns {object} - Filtered data object
 */
/**
 * Filter data to only include editable fields
 * @param {object} data - The data object to filter
 * @param {Array} editableFieldIds - Array of editable field IDs
 * @returns {object} - Filtered data object
 */
const filterEditableData = (data, editableFieldIds) => {
    const filtered = {};

    for (const key of Object.keys(data)) {
        if (editableFieldIds.includes(key)) {
            filtered[key] = data[key];
        }
    }

    return filtered;
};

module.exports = {
    validateFieldValue,
    validateFormData,
    sanitizeFormData,
    filterEditableData,
};
