const eventService = require('../services/event.service');
const response = require('../utils/response');
const constant = require('../constants');

/**
 * Create a new event
 * POST /v1/events
 */
const create = async (req, res) => {
    try {
        const eventBody = {
            ...req.body,
            createdBy: req.user._id,
        };
        const event = await eventService.create(eventBody);
        return response.success({
            res,
            msg: 'Event created successfully',
            status: constant.STATUS_CODE.CREATED,
            data: event,
        });
    } catch (error) {
        return response.error({
            res,
            msg: error.message || constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get all events
 * GET /v1/events
 */
const getEvents = async (req, res) => {
    try {
        const events = await eventService.getAll(req.user);
        return response.success({
            res,
            msg: 'Events fetched successfully',
            status: constant.STATUS_CODE.OK,
            data: events,
        });
    } catch (error) {
        return response.error({
            res,
            msg: error.message || constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = {
    create,
    getEvents,
};
