const { Event } = require('../models/event.model');
const { Booking } = require('../models/booking.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const getEvents = asyncHandler(async (req, res) => {
  const { status, category, search, page, limit } = req.query;
  const filters = {};

  if (status) {
    filters.status = status;
  }

  if (category) {
    filters.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }

  if (search) {
    filters.title = new RegExp(escapeRegex(search), 'i');
  }

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filters).sort({ date: 1, createdAt: -1 }).skip(skip).limit(limit),
    Event.countDocuments(filters)
  ]);

  res.status(200).json({
    status: 'success',
    results: events.length,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1
    },
    data: {
      events
    }
  });
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      event
    }
  });
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'Event created successfully',
    data: {
      event
    }
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (req.body.capacity !== undefined && req.body.capacity < event.bookedSeats) {
    throw new AppError('Capacity cannot be lower than the number of booked seats', 409);
  }

  Object.assign(event, req.body);
  await event.save();

  res.status(200).json({
    status: 'success',
    message: 'Event updated successfully',
    data: {
      event
    }
  });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  await Booking.deleteMany({ eventId: event._id });

  res.status(200).json({
    status: 'success',
    message: 'Event deleted successfully'
  });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
