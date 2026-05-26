const { Event } = require('../models/event.model');
const { Booking } = require('../models/booking.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const describeBookingBlocker = (event) => {
  if (!event) {
    return new AppError('Event not found', 404);
  }

  if (['Cancelled', 'Completed'].includes(event.status)) {
    return new AppError(`Bookings are not allowed for ${event.status.toLowerCase()} events`, 409);
  }

  if (event.bookedSeats >= event.capacity) {
    return new AppError('Event has reached full capacity', 409);
  }

  return new AppError('Booking could not be created', 409);
};

const createBooking = asyncHandler(async (req, res) => {
  const eventId = req.params.id;

  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: { $nin: ['Cancelled', 'Completed'] },
      $expr: { $lt: ['$bookedSeats', '$capacity'] }
    },
    { $inc: { bookedSeats: 1 } },
    { new: true, runValidators: true }
  );

  if (!event) {
    const existingEvent = await Event.findById(eventId);
    throw describeBookingBlocker(existingEvent);
  }

  let booking;

  try {
    booking = await Booking.create({
      eventId,
      attendeeName: req.body.attendeeName,
      attendeeEmail: req.body.attendeeEmail
    });
  } catch (error) {
    await Event.findByIdAndUpdate(eventId, { $inc: { bookedSeats: -1 } });
    throw error;
  }

  res.status(201).json({
    status: 'success',
    message: 'Booking confirmed successfully',
    data: {
      booking,
      event
    }
  });
});

const getBookingsForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const bookings = await Booking.find({ eventId: event._id }).sort({ bookedAt: -1 });

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: {
      event,
      bookings
    }
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId);

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status === 'Cancelled') {
    throw new AppError('Booking is already cancelled', 409);
  }

  booking.status = 'Cancelled';
  await booking.save();

  const event = await Event.findOneAndUpdate(
    { _id: booking.eventId, bookedSeats: { $gt: 0 } },
    { $inc: { bookedSeats: -1 } },
    { new: true }
  );

  res.status(200).json({
    status: 'success',
    message: 'Booking cancelled successfully',
    data: {
      booking,
      event
    }
  });
});

module.exports = {
  createBooking,
  getBookingsForEvent,
  cancelBooking
};
