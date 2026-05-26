const express = require('express');

const { cancelBooking } = require('../controllers/booking.controller');
const validate = require('../middleware/validate');
const { bookingIdParamSchema } = require('../validations/booking.validation');

const router = express.Router();

router.delete('/:bookingId', validate(bookingIdParamSchema, 'params'), cancelBooking);

module.exports = router;
