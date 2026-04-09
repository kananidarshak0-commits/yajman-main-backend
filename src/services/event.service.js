const { Event, UserPermission, Category } = require('../models');

/**
 * Create a new event
 * @param {object} eventBody
 * @returns {Promise<Event>}
 */
const create = async (eventBody) => {
    return Event.create(eventBody);
};

/**
 * Get all events
 * @param {object} user
 * @returns {Promise<Array<Event>>}
 */
const getAll = async (user) => {
    let filter = {};

    if (user.role === 'user') {
        // Find categories the user has access to
        const permissions = await UserPermission.find({
            userId: user._id,
            categoryGranted: true,
        }).select('categoryId');

        const categoryIds = permissions.map((p) => p.categoryId);

        // Find categories related to these permissions
        const categories = await Category.find({
            _id: { $in: categoryIds },
            eventId: { $exists: true }, // Ensure category is linked to an event
        }).select('eventId');

        const eventIds = categories.map((c) => c.eventId);

        filter = { _id: { $in: eventIds } };
    }

    return Event.find(filter).sort({ createdAt: -1 });
};

/**
 * Get event by ID
 * @param {string} id
 * @returns {Promise<Event>}
 */
const getById = async (id) => {
    return Event.findById(id);
};

module.exports = {
    create,
    getAll,
    getById,
};
