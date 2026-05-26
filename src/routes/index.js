const express = require('express');

const bookingRoutes = require('./booking.routes');
const eventRoutes = require('./event.routes');

const router = express.Router();

router.use('/events', eventRoutes);
router.use('/bookings', bookingRoutes);

module.exports = router;
