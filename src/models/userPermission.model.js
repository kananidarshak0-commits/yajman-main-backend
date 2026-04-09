const mongoose = require('mongoose');

const userPermissionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required'],
        },
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category ID is required'],
        },
        categoryGranted: {
            type: Boolean,
            default: false,
        },
        formId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Form',
            default: null,
        },
        formGranted: {
            type: Boolean,
            default: false,
        },
        canView: {
            type: Boolean,
            default: false,
        },
        canAdd: {
            type: Boolean,
            default: false,
        },
        canEdit: {
            type: Boolean,
            default: false,
        },
        canDelete: {
            type: Boolean,
            default: false,
        },
        canEditOwnOnly: {
            type: Boolean,
            default: true,
        },
        canDeleteOwnOnly: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Compound unique index to ensure one permission record per user-category-form combination
userPermissionSchema.index({ userId: 1, categoryId: 1, formId: 1 }, { unique: true });

// Index for quick lookup by userId
userPermissionSchema.index({ userId: 1 });

module.exports = mongoose.model('UserPermission', userPermissionSchema);
