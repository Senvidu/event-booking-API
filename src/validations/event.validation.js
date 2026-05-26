const Joi = require('joi');
const { eventStatuses } = require('../models/event.model');

const objectId = Joi.string().hex().length(24);

const eventBase = {
  title: Joi.string().trim().min(3).max(120),
  description: Joi.string().trim().max(2000).allow('', null),
  date: Joi.date().iso().greater('now').messages({
    'date.greater': 'date must be in the future'
  }),
  location: Joi.string().trim().min(2).max(200),
  category: Joi.string().trim().min(2).max(80),
  capacity: Joi.number().integer().min(1),
  status: Joi.string().valid(...eventStatuses)
};

const createEventSchema = Joi.object({
  title: eventBase.title.required(),
  description: eventBase.description.default(''),
  date: eventBase.date.required(),
  location: eventBase.location.required(),
  category: eventBase.category.default('General'),
  capacity: eventBase.capacity.required(),
  status: eventBase.status.default('Upcoming')
});

const updateEventSchema = Joi.object({
  title: eventBase.title,
  description: eventBase.description,
  date: eventBase.date,
  location: eventBase.location,
  category: eventBase.category,
  capacity: eventBase.capacity,
  status: eventBase.status
}).min(1);

const eventQuerySchema = Joi.object({
  status: Joi.string().valid(...eventStatuses),
  category: Joi.string().trim().min(1).max(80),
  search: Joi.string().trim().min(1).max(120),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

const eventIdParamSchema = Joi.object({
  id: objectId.required()
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  eventQuerySchema,
  eventIdParamSchema
};
