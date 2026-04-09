const express = require('express');
const eventController = require('../controllers/event.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createEventSchema } = require('../validations/event.validation');

const router = express.Router();

router.use(authMiddleware);

router.post('/', validate(createEventSchema), eventController.create);
router.get('/', eventController.getEvents);

module.exports = router;
