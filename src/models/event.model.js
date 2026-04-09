const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add an event name'],
            unique: true,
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

// Virtual populate for categories
eventSchema.virtual('categories', {
    ref: 'Category',
    localField: '_id',
    foreignField: 'eventId',
});

// Virtual populate for forms
eventSchema.virtual('forms', {
    ref: 'Form',
    localField: '_id',
    foreignField: 'eventId',
});

module.exports = mongoose.model('Event', eventSchema);
