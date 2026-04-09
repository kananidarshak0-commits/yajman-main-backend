
const { Category, Form, User, FormData, UserPermission, Event } = require('../models');
const { getUserAccessibleCategories } = require('../utils/permission.helper');

/**
 * Get super admin dashboard statistics
 */
const getSuperAdminStats = async (eventId) => {
    let categoryCount = 0;
    let formCount = 0;
    let dataCount = 0;

    // 1. Get total user count (Always Global)
    const userCount = await User.countDocuments({ role: 'user' });

    if (eventId) {
        // Filter by Event
        const eventIdObj = eventId;

        // Categories for this event
        categoryCount = await Category.countDocuments({ eventId: eventIdObj });
        const categories = await Category.find({ eventId: eventIdObj }).select('_id');
        const categoryIds = categories.map(c => c._id);

        // Forms linked to this event directly OR via category
        const forms = await Form.find({
            $or: [
                { eventId: eventIdObj },
                { categoryId: { $in: categoryIds } }
            ]
        }).select('_id');

        formCount = forms.length;
        const formIds = forms.map(f => f._id);

        // Entries for these forms
        dataCount = await FormData.countDocuments({ formId: { $in: formIds } });

    } else {
        // Global Counts
        [categoryCount, formCount, dataCount] = await Promise.all([
            Category.countDocuments(),
            Form.countDocuments(),
            FormData.countDocuments(),
        ]);
    }

    // Get recent activity (Global)
    const recentCategories = await Category.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('createdBy', 'username name');

    const recentForms = await Form.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('categoryId', 'name')
        .populate('createdBy', 'username name');

    const recentUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-password');

    return {
        statistics: {
            totalCategories: categoryCount,
            totalForms: formCount,
            totalUsers: userCount,
            totalEntries: dataCount,
        },
        recentActivity: {
            categories: recentCategories,
            forms: recentForms,
            users: recentUsers,
        },
    };
};

/**
 * Get user dashboard statistics
 */
const getUserStats = async (userId, eventId) => {
    // Get accessible categories (Global)
    let accessibleCategories = await getUserAccessibleCategories(userId);

    // Get form permissions for this user (Global)
    const formPermissions = await UserPermission.find({
        userId,
        formGranted: true,
    });

    // Original (Global) Form IDs
    let accessibleFormIds = formPermissions.map((p) => p.formId).filter((id) => id);

    let userEntriesCount = 0;

    if (eventId) {
        // --- Filter Logic ---

        // 1. Filter accessibleCategories
        // Note: accessibleCategories objects have populated data, but structure depends on helper.
        // Assuming helper returns objects that have _id or category info.
        // Helper returns: Object.values(categoryMap). categoryMap values have ...cp.categoryId.toObject().
        // So they should have eventId field if it was in the category model. 
        // We need to ensure category model has eventId and it's populated or present.
        // It is in the model.
        accessibleCategories = accessibleCategories.filter(cat =>
            cat.eventId && cat.eventId.toString() === eventId
        );

        // 2. Determine Forms belonging to this Event (for filtering accessibleFormIds)
        // Get all categories in this event (independent of user permission, to check form parent)
        const eventCategories = await Category.find({ eventId }).select('_id');
        const eventCategoryIds = eventCategories.map(c => c._id.toString());

        // Get all forms in this event (directly or via category)
        const eventForms = await Form.find({
            $or: [
                { eventId },
                { categoryId: { $in: eventCategoryIds } }
            ]
        }).select('_id');
        const eventFormIds = eventForms.map(f => f._id.toString());

        // Filter accessibleFormIds
        accessibleFormIds = accessibleFormIds.filter(id => eventFormIds.includes(id.toString()));

        // 3. User entries for THIS event only
        userEntriesCount = await FormData.countDocuments({
            createdBy: userId,
            formId: { $in: eventFormIds } // Only entries in forms belonging to this event
        });

    } else {
        // Global User Entries
        userEntriesCount = await FormData.countDocuments({ createdBy: userId });
    }

    // Count total entries in accessible forms (Filtered or Global)
    const accessibleEntriesCount = await FormData.countDocuments({
        formId: { $in: accessibleFormIds },
    });

    // Get user's recent entries (Filtered or Global)
    let recentEntriesQuery = { createdBy: userId };
    if (eventId) {
        // We need to filter recent entries to only show those from the event
        // But we can't easily filter by eventId directly on FormData.
        // We rely on formId being in the list of event forms.
        // We already have 'eventForms' but let's re-fetch if needed or reuse logic.
        // To be efficient, let's reuse the logic: finding forms for the event.
        // We can just use the same query as userEntriesCount if we had the full list of event forms.
        // Re-calculating eventFormIds if we are in event block.

        // Let's do a cleaner way:
        const eventCategories = await Category.find({ eventId }).select('_id');
        const eventCategoryIds = eventCategories.map(c => c._id);
        const eventForms = await Form.find({
            $or: [
                { eventId },
                { categoryId: { $in: eventCategoryIds } }
            ]
        }).select('_id');
        const eventFormIds = eventForms.map(f => f._id);

        recentEntriesQuery.formId = { $in: eventFormIds };
    }

    const recentEntries = await FormData.find(recentEntriesQuery)
        .sort({ createdAt: -1 })
        .limit(10)
        .populate({
            path: 'formId',
            select: 'name',
            populate: {
                path: 'categoryId',
                select: 'name',
            },
        });

    return {
        statistics: {
            accessibleCategories: accessibleCategories.length,
            accessibleForms: accessibleFormIds.length,
            myEntries: userEntriesCount,
            totalAccessibleEntries: accessibleEntriesCount,
        },
        accessibleCategories,
        recentEntries: recentEntries.map((entry) => ({
            _id: entry._id,
            formName: entry.formId?.name || 'Unknown Form',
            categoryName: entry.formId?.categoryId?.name || 'Unknown Category',
            createdAt: entry.createdAt,
        })),
    };
};

module.exports = {
    getSuperAdminStats,
    getUserStats,
};
