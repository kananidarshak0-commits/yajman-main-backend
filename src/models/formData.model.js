const mongoose = require('mongoose');

const formDataSchema = new mongoose.Schema(
    {
        formId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Form',
            required: [true, 'Form ID is required'],
        },
        data: {
            type: mongoose.Schema.Types.Mixed,
            required: [true, 'Data is required'],
            default: {},
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: false,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
formDataSchema.index({ formId: 1 });
formDataSchema.index({ createdBy: 1 });
formDataSchema.index({ formId: 1, createdBy: 1 });

module.exports = mongoose.model('FormData', formDataSchema);
