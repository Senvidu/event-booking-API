const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../src/app');
const { Event } = require('../src/models/event.model');
const { Booking } = require('../src/models/booking.model');

const futureDate = (days = 1) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const validEventPayload = (overrides = {}) => ({
  title: 'Backend Conference',
  description: 'A conference for backend engineers.',
  date: futureDate(),
  location: 'Colombo',
  category: 'Tech',
  capacity: 2,
  ...overrides
});

const validBookingPayload = (overrides = {}) => ({
  attendeeName: 'Jane Doe',
  attendeeEmail: 'jane@example.com',
  ...overrides
});

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  const mongoUri = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/event_booking_api_test';
  await mongoose.connect(mongoUri);
});

afterEach(async () => {
  await Promise.all([Event.deleteMany({}), Booking.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('Event management', () => {
  it('creates an event with default Upcoming status and availableSeats', async () => {
    const response = await request(app).post('/events').send(validEventPayload()).expect(201);

    expect(response.body.data.event.status).toBe('Upcoming');
    expect(response.body.data.event.bookedSeats).toBe(0);
    expect(response.body.data.event.availableSeats).toBe(2);
  });

  it('rejects invalid event input', async () => {
    const response = await request(app)
      .post('/events')
      .send(validEventPayload({ title: 'No', date: new Date(Date.now() - 1000).toISOString() }))
      .expect(400);

    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors.length).toBeGreaterThanOrEqual(1);
  });

  it('supports status, category, search, and pagination on event listing', async () => {
    await Event.create([
      validEventPayload({ title: 'Node Workshop', category: 'Workshop', date: futureDate(2) }),
      validEventPayload({ title: 'Music Night', category: 'Music', date: futureDate(3) }),
      validEventPayload({ title: 'Advanced Node', category: 'Workshop', date: futureDate(4), status: 'Cancelled' })
    ]);

    const response = await request(app)
      .get('/events')
      .query({ category: 'workshop', search: 'node', status: 'Upcoming', page: 1, limit: 1 })
      .expect(200);

    expect(response.body.results).toBe(1);
    expect(response.body.pagination.total).toBe(1);
    expect(response.body.data.events[0].title).toBe('Node Workshop');
    expect(response.body.data.events[0]).toHaveProperty('availableSeats');
  });
});

describe('Booking management', () => {
  it('books a seat, rejects overbooking, and frees the seat when cancelled', async () => {
    const event = await Event.create(validEventPayload({ capacity: 1 }));

    const bookingResponse = await request(app)
      .post(`/events/${event._id}/bookings`)
      .send(validBookingPayload())
      .expect(201);

    expect(bookingResponse.body.data.event.bookedSeats).toBe(1);
    expect(bookingResponse.body.data.event.availableSeats).toBe(0);

    await request(app)
      .post(`/events/${event._id}/bookings`)
      .send(validBookingPayload({ attendeeEmail: 'second@example.com' }))
      .expect(409);

    const bookingId = bookingResponse.body.data.booking._id;
    const cancelResponse = await request(app).delete(`/bookings/${bookingId}`).expect(200);

    expect(cancelResponse.body.data.booking.status).toBe('Cancelled');
    expect(cancelResponse.body.data.event.bookedSeats).toBe(0);
    expect(cancelResponse.body.data.event.availableSeats).toBe(1);
  });

  it('rejects bookings for cancelled or completed events', async () => {
    const event = await Event.create(validEventPayload({ status: 'Completed' }));

    const response = await request(app)
      .post(`/events/${event._id}/bookings`)
      .send(validBookingPayload())
      .expect(409);

    expect(response.body.message).toContain('completed');
  });

  it('does not allow capacity to be reduced below booked seats', async () => {
    const event = await Event.create(validEventPayload({ capacity: 3 }));

    await request(app).post(`/events/${event._id}/bookings`).send(validBookingPayload()).expect(201);
    await request(app)
      .post(`/events/${event._id}/bookings`)
      .send(validBookingPayload({ attendeeName: 'John Doe', attendeeEmail: 'john@example.com' }))
      .expect(201);

    const invalidCapacity = await request(app).put(`/events/${event._id}`).send({ capacity: 0 }).expect(400);

    expect(invalidCapacity.body.message).toBe('Validation failed');

    const conflict = await request(app).put(`/events/${event._id}`).send({ capacity: 1 }).expect(409);

    expect(conflict.body.message).toBe('Capacity cannot be lower than the number of booked seats');

    const validUpdate = await request(app).put(`/events/${event._id}`).send({ capacity: 2 }).expect(200);
    expect(validUpdate.body.data.event.availableSeats).toBe(0);
  });
});
