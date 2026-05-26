const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const createBookingSchema = Joi.object({
  attendeeName: Joi.string().trim().min(2).max(120).required(),
  attendeeEmail: Joi.string().trim().email().max(254).required()
});

const bookingIdParamSchema = Joi.object({
  bookingId: objectId.required()
});

module.exports = {
  createBookingSchema,
  bookingIdParamSchema
};
