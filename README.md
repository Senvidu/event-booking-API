# Event Booking API

RESTful backend API for creating events, booking seats, and enforcing booking business rules such as event capacity, status restrictions, and seat release on cancellation.

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- Joi validation
- Swagger UI documentation
- Jest and Supertest for tests

## Features

- Create, list, view, update, and delete events.
- Filter events by `status` and `category`.
- Search events by title keyword.
- Paginate event results with `page` and `limit`.
- Book seats for events.
- View all bookings for an event.
- Cancel bookings by booking ID.
- Return `availableSeats` on every event response.
- Reject bookings when an event is `Cancelled`, `Completed`, or full.
- Free one seat when a confirmed booking is cancelled.
- Centralized validation and error responses.
- OpenAPI docs at `/api-docs`.

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/Senvidu/event-booking-API.git
cd event-booking-API
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Update `.env` if needed:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking_api
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/event_booking_api_test
NODE_ENV=development
```

### 3. Run MongoDB

Make sure MongoDB is running locally, or replace `MONGODB_URI` with your MongoDB Atlas connection string.

### 4. Start the API

```bash
npm run dev
```

The API will run at:

```text
http://localhost:3000
```

Swagger documentation:

```text
http://localhost:3000/api-docs
```

## Scripts

```bash
npm start       # run production server
npm run dev     # run with nodemon
npm test        # run test suite
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/events` | List events with filtering, search, and pagination |
| `GET` | `/events/:id` | Retrieve a single event |
| `POST` | `/events` | Create a new event |
| `PUT` | `/events/:id` | Update event details or status |
| `DELETE` | `/events/:id` | Delete an event |
| `POST` | `/events/:id/bookings` | Book a seat for an event |
| `GET` | `/events/:id/bookings` | View all bookings for an event |
| `DELETE` | `/bookings/:bookingId` | Cancel a booking |

## Sample Requests

### Create an event

```bash
curl -X POST http://localhost:3000/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Node.js Summit",
    "description": "A practical backend engineering meetup.",
    "date": "2027-05-01T09:00:00.000Z",
    "location": "Colombo",
    "category": "Tech",
    "capacity": 50
  }'
```

### List events

```bash
curl "http://localhost:3000/events?status=Upcoming&category=Tech&search=node&page=1&limit=10"
```

### Book a seat

```bash
curl -X POST http://localhost:3000/events/EVENT_ID/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "attendeeName": "Jane Doe",
    "attendeeEmail": "jane@example.com"
  }'
```

### Cancel a booking

```bash
curl -X DELETE http://localhost:3000/bookings/BOOKING_ID
```

## Response Format

Successful responses use:

```json
{
  "status": "success",
  "message": "Event created successfully",
  "data": {}
}
```

Error responses use:

```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "\"title\" length must be at least 3 characters long"
    }
  ]
}
```

## Business Rules

- New events default to `Upcoming` status.
- Allowed event statuses are `Upcoming`, `Ongoing`, `Completed`, and `Cancelled`.
- Booking statuses are `Confirmed` and `Cancelled`.
- Bookings are rejected for `Cancelled` and `Completed` events.
- Bookings are rejected when `bookedSeats` reaches `capacity`.
- Cancelling a confirmed booking marks it as `Cancelled` and decrements the related event's `bookedSeats`.
- Event capacity cannot be updated below the current number of booked seats.

## Validation Notes

- Event dates must be in the future when creating or updating through the API.
- Attendee emails must be valid email addresses.
- MongoDB ObjectId route parameters are validated before controller logic runs.

## Testing

```bash
npm test
```

Tests cover event creation, validation, filtering, booking, overbooking prevention, cancellation, and capacity rules.
They use `MONGODB_URI_TEST` when provided, or `mongodb://127.0.0.1:27017/event_booking_api_test` by default.
