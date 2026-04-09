const dashboardService = require('../services/dashboard.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Get super admin dashboard statistics
 * GET /v1/dashboard/superadmin
 */
const getSuperAdminStats = async (req, res) => {
    try {
        const { eventId } = req.query;
        const stats = await dashboardService.getSuperAdminStats(eventId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.DASHBOARD_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: stats,
        });
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get user dashboard statistics
 * GET /v1/dashboard/user
 */
const getUserStats = async (req, res) => {
    try {
        const { eventId } = req.query;
        const stats = await dashboardService.getUserStats(req.user._id, eventId);
        return response.success({
            res,
            msg: constant.INFO_MSGS.DASHBOARD_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: stats,
        });
    } catch (error) {
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = {
    getSuperAdminStats,
    getUserStats,
};
