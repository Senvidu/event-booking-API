const express = require('express');

const {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent
} = require('../controllers/event.controller');
const { createBooking, getBookingsForEvent } = require('../controllers/booking.controller');
const validate = require('../middleware/validate');
const {
  createEventSchema,
  eventIdParamSchema,
  eventQuerySchema,
  updateEventSchema
} = require('../validations/event.validation');
const { createBookingSchema } = require('../validations/booking.validation');

const router = express.Router();

router
  .route('/')
  .get(validate(eventQuerySchema, 'query'), getEvents)
  .post(validate(createEventSchema), createEvent);

router
  .route('/:id')
  .get(validate(eventIdParamSchema, 'params'), getEventById)
  .put(validate(eventIdParamSchema, 'params'), validate(updateEventSchema), updateEvent)
  .delete(validate(eventIdParamSchema, 'params'), deleteEvent);

router
  .route('/:id/bookings')
  .post(validate(eventIdParamSchema, 'params'), validate(createBookingSchema), createBooking)
  .get(validate(eventIdParamSchema, 'params'), getBookingsForEvent);

module.exports = router;
