const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a category name'],
            trim: true,
        },
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: false,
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

// Virtual populate for forms count
categorySchema.virtual('forms', {
    ref: 'Form',
    localField: '_id',
    foreignField: 'categoryId',
});

// Compound index for unique category name within an event
categorySchema.index(
    { eventId: 1, name: 1 },
    {
        unique: true,
        partialFilterExpression: { eventId: { $exists: true } }
    }
);

// Global unique name for categories without event
categorySchema.index(
    { name: 1 },
    {
        unique: true,
        partialFilterExpression: { eventId: { $exists: false } }
    }
);

module.exports = mongoose.model('Category', categorySchema);
