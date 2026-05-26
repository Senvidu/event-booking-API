const mongoose = require('mongoose');

const bookingStatuses = ['Confirmed', 'Cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required'],
      index: true
    },
    attendeeName: {
      type: String,
      required: [true, 'Attendee name is required'],
      trim: true,
      minlength: [2, 'Attendee name must be at least 2 characters'],
      maxlength: [120, 'Attendee name cannot exceed 120 characters']
    },
    attendeeEmail: {
      type: String,
      required: [true, 'Attendee email is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Attendee email cannot exceed 254 characters']
    },
    bookedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: {
        values: bookingStatuses,
        message: 'Booking status must be Confirmed or Cancelled'
      },
      default: 'Confirmed'
    }
  },
  {
    timestamps: false,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.id;
        return ret;
      }
    }
  }
);

module.exports = {
  Booking: mongoose.model('Booking', bookingSchema),
  bookingStatuses
};
