const mongoose = require('mongoose');

const formSchema = new mongoose.Schema(
    {
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: false,
        },
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: false,
        },
        name: {
            type: String,
            required: [true, 'Please add a form name'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
        isPublic: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Virtual populate for fields
formSchema.virtual('fields', {
    ref: 'FormField',
    localField: '_id',
    foreignField: 'formId',
    options: { sort: { orderIndex: 1 } },
});

// Compound index for unique form name within a category
// Use partial filter to handle forms without category
formSchema.index(
    { categoryId: 1, name: 1 },
    {
        unique: true,
        partialFilterExpression: { categoryId: { $exists: true } }
    }
);

// Unique name for public forms within an event
formSchema.index(
    { eventId: 1, name: 1 },
    {
        unique: true,
        partialFilterExpression: {
            categoryId: { $exists: false },
            eventId: { $exists: true }
        }
    }
);

// Global unique name for public forms without event
formSchema.index(
    { name: 1 },
    {
        unique: true,
        partialFilterExpression: {
            categoryId: { $exists: false },
            eventId: { $exists: false }
        }
    }
);

module.exports = mongoose.model('Form', formSchema);
