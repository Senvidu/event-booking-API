module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Event Booking API',
    version: '1.0.0',
    description: 'REST API for managing events and bookings.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development'
    }
  ],
  tags: [
    { name: 'Events' },
    { name: 'Bookings' }
  ],
  paths: {
    '/events': {
      get: {
        tags: ['Events'],
        summary: 'List events',
        parameters: [
          { in: 'query', name: 'status', schema: { type: 'string', enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'] } },
          { in: 'query', name: 'category', schema: { type: 'string' } },
          { in: 'query', name: 'search', schema: { type: 'string' } },
          { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } }
        ],
        responses: {
          200: { description: 'Events returned successfully' },
          400: { description: 'Invalid query parameters' }
        }
      },
      post: {
        tags: ['Events'],
        summary: 'Create an event',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventInput' }
            }
          }
        },
        responses: {
          201: { description: 'Event created successfully' },
          400: { description: 'Invalid request body' }
        }
      }
    },
    '/events/{id}': {
      get: {
        tags: ['Events'],
        summary: 'Get one event',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: { description: 'Event returned successfully' },
          404: { description: 'Event not found' }
        }
      },
      put: {
        tags: ['Events'],
        summary: 'Update an event',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventUpdateInput' }
            }
          }
        },
        responses: {
          200: { description: 'Event updated successfully' },
          400: { description: 'Invalid request body' },
          404: { description: 'Event not found' },
          409: { description: 'Capacity lower than booked seats' }
        }
      },
      delete: {
        tags: ['Events'],
        summary: 'Delete an event',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: { description: 'Event deleted successfully' },
          404: { description: 'Event not found' }
        }
      }
    },
    '/events/{id}/bookings': {
      post: {
        tags: ['Bookings'],
        summary: 'Book a seat for an event',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BookingInput' }
            }
          }
        },
        responses: {
          201: { description: 'Booking confirmed successfully' },
          400: { description: 'Invalid request body' },
          404: { description: 'Event not found' },
          409: { description: 'Event cannot be booked' }
        }
      },
      get: {
        tags: ['Bookings'],
        summary: 'List bookings for an event',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: { description: 'Bookings returned successfully' },
          404: { description: 'Event not found' }
        }
      }
    },
    '/bookings/{bookingId}': {
      delete: {
        tags: ['Bookings'],
        summary: 'Cancel a booking',
        parameters: [{ $ref: '#/components/parameters/BookingId' }],
        responses: {
          200: { description: 'Booking cancelled successfully' },
          404: { description: 'Booking not found' },
          409: { description: 'Booking already cancelled' }
        }
      }
    }
  },
  components: {
    parameters: {
      EventId: {
        in: 'path',
        name: 'id',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' }
      },
      BookingId: {
        in: 'path',
        name: 'bookingId',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' }
      }
    },
    schemas: {
      EventInput: {
        type: 'object',
        required: ['title', 'date', 'location', 'capacity'],
        properties: {
          title: { type: 'string', example: 'Node.js Summit' },
          description: { type: 'string', example: 'A practical backend engineering meetup.' },
          date: { type: 'string', format: 'date-time', example: '2027-05-01T09:00:00.000Z' },
          location: { type: 'string', example: 'Colombo' },
          category: { type: 'string', example: 'Tech' },
          capacity: { type: 'integer', example: 50 },
          status: { type: 'string', enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'], default: 'Upcoming' }
        }
      },
      EventUpdateInput: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          date: { type: 'string', format: 'date-time' },
          location: { type: 'string' },
          category: { type: 'string' },
          capacity: { type: 'integer' },
          status: { type: 'string', enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'] }
        }
      },
      BookingInput: {
        type: 'object',
        required: ['attendeeName', 'attendeeEmail'],
        properties: {
          attendeeName: { type: 'string', example: 'Jane Doe' },
          attendeeEmail: { type: 'string', format: 'email', example: 'jane@example.com' }
        }
      }
    }
  }
};
