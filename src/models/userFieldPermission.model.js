const mongoose = require('mongoose');

const userFieldPermissionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required'],
        },
        fieldId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'FormField',
            required: [true, 'Field ID is required'],
        },
        isVisible: {
            type: Boolean,
            default: true,
        },
        isEditable: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Compound unique index to ensure one permission record per user-field combination
userFieldPermissionSchema.index({ userId: 1, fieldId: 1 }, { unique: true });

// Index for quick lookup by userId
userFieldPermissionSchema.index({ userId: 1 });

module.exports = mongoose.model('UserFieldPermission', userFieldPermissionSchema);
