const mongoose = require('mongoose');

const formFieldSchema = new mongoose.Schema(
    {
        formId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Form',
            required: [true, 'Form ID is required'],
        },
        label: {
            type: String,
            required: [true, 'Please add a field label'],
            trim: true,
        },
        fieldType: {
            type: String,
            required: [true, 'Please specify the field type'],
            enum: ['text', 'number', 'email', 'date', 'dropdown', 'radio', 'checkbox', 'textarea', 'file'],
            default: 'text',
        },
        filterType: {
            type: String,
            enum: ['text', 'dropdown', 'date', 'date_range', "none"],
            default: "none", // If null, backend can decide default based on fieldType
        },
        filterOptions: {
            type: [String],
            default: [],
        },
        placeholder: {
            type: String,
            default: '',
        },
        isRequired: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isEditable: {
            type: Boolean,
            default: true,
        },
        options: {
            type: [String],
            default: [],
        },
        defaultValue: {
            type: String,
            default: '',
        },
        validationRules: {
            minLength: { type: Number, default: null },
            maxLength: { type: Number, default: null },
            min: { type: Number, default: null },
            max: { type: Number, default: null },
            pattern: { type: String, default: null },
        },
        orderIndex: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for ordering within a form
formFieldSchema.index({ formId: 1, orderIndex: 1 });

module.exports = mongoose.model('FormField', formFieldSchema);
