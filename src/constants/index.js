/**
 * Application Constants
 * Contains all status codes, error messages, and info messages
 */

const STATUS_CODE = {
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
};

const ERROR_MSGS = {
    // General Errors
    INTERNAL_SERVER_ERROR: 'Internal server error',
    BAD_REQUEST: 'Bad request',
    DATA_NOT_FOUND: 'Data not found',
    VALIDATION_ERROR: 'Validation error',

    // Auth Errors
    UNAUTHORIZED: 'Unauthorized access',
    INVALID_CREDENTIALS: 'Invalid credentials',
    TOKEN_EXPIRED: 'Token has expired',
    TOKEN_REQUIRED: 'Authentication token is required',
    INVALID_TOKEN: 'Invalid authentication token',
    ACCOUNT_INACTIVE: 'Account is inactive. Please contact administrator',

    // User Errors
    USER_NOT_FOUND: 'User not found',
    USER_ALREADY_EXISTS: 'User already exists',
    USERNAME_EXISTS: 'Username already exists',
    EMAIL_EXISTS: 'Email already exists',
    INVALID_PASSWORD: 'Invalid password',

    // Category Errors
    CATEGORY_NOT_FOUND: 'Category not found',
    CATEGORY_EXISTS: 'Category name already exists',

    // Form Errors
    FORM_NOT_FOUND: 'Form not found',
    FORM_EXISTS: 'Form name already exists in this category',

    // Field Errors
    FIELD_NOT_FOUND: 'Field not found',
    INVALID_FIELD_TYPE: 'Invalid field type',

    // Permission Errors
    PERMISSION_DENIED: 'Permission denied',
    NO_ACCESS_CATEGORY: 'You do not have access to this category',
    NO_ACCESS_FORM: 'You do not have access to this form',
    NO_VIEW_PERMISSION: 'You do not have permission to view data',
    NO_ADD_PERMISSION: 'You do not have permission to add data',
    NO_EDIT_PERMISSION: 'You do not have permission to edit data',
    NO_DELETE_PERMISSION: 'You do not have permission to delete data',
    EDIT_OWN_ONLY: 'You can only edit records you created',
    DELETE_OWN_ONLY: 'You can only delete records you created',
    SUPERADMIN_REQUIRED: 'Super admin access required',

    // Form Data Errors
    RECORD_NOT_FOUND: 'Record not found',
};

const INFO_MSGS = {
    // General Success
    SUCCESS: 'Success',
    CREATED: 'Created successfully',
    UPDATED: 'Updated successfully',
    DELETED: 'Deleted successfully',
    FETCHED: 'Data fetched successfully',

    // Auth Success
    REGISTER_SUCCESS: 'User registered successfully',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logged out successfully',
    PASSWORD_RESET: 'Password reset successfully',

    // User Success
    USER_CREATED: 'User created successfully',
    USER_UPDATED: 'User updated successfully',
    USER_DELETED: 'User deleted successfully',
    USER_FETCHED: 'User fetched successfully',
    USERS_FETCHED: 'Users fetched successfully',
    STATUS_UPDATED: 'Status updated successfully',

    // Category Success
    CATEGORY_CREATED: 'Category created successfully',
    CATEGORY_UPDATED: 'Category updated successfully',
    CATEGORY_DELETED: 'Category and all related data deleted successfully',
    CATEGORY_FETCHED: 'Category fetched successfully',
    CATEGORIES_FETCHED: 'Categories fetched successfully',

    // Form Success
    FORM_CREATED: 'Form created successfully',
    FORM_UPDATED: 'Form updated successfully',
    FORM_DELETED: 'Form and all related data deleted successfully',
    FORM_FETCHED: 'Form fetched successfully',
    FORMS_FETCHED: 'Forms fetched successfully',

    // Field Success
    FIELD_CREATED: 'Field created successfully',
    FIELDS_CREATED: 'Fields created successfully',
    FIELD_UPDATED: 'Field updated successfully',
    FIELD_DELETED: 'Field deleted successfully',
    FIELDS_FETCHED: 'Fields fetched successfully',
    FIELDS_REORDERED: 'Fields reordered successfully',

    // Permission Success
    PERMISSIONS_ASSIGNED: 'Permissions assigned successfully',
    PERMISSIONS_UPDATED: 'Permissions updated successfully',
    PERMISSIONS_DELETED: 'Permissions deleted successfully',
    PERMISSIONS_FETCHED: 'Permissions fetched successfully',

    // Form Data Success
    RECORD_CREATED: 'Record created successfully',
    RECORD_UPDATED: 'Record updated successfully',
    RECORD_DELETED: 'Record deleted successfully',
    RECORDS_FETCHED: 'Data fetched successfully',

    // Dashboard
    DASHBOARD_FETCHED: 'Dashboard statistics fetched successfully',
};

module.exports = {
    STATUS_CODE,
    ERROR_MSGS,
    INFO_MSGS,
};
