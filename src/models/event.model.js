const mongoose = require('mongoose');

const eventStatuses = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Event title must be at least 3 characters'],
      maxlength: [120, 'Event title cannot exceed 120 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: ''
    },
    date: {
      type: Date,
      required: [true, 'Event date is required']
    },
    location: {
      type: String,
      required: [true, 'Event location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters']
    },
    category: {
      type: String,
      trim: true,
      maxlength: [80, 'Category cannot exceed 80 characters'],
      default: 'General'
    },
    capacity: {
      type: Number,
      required: [true, 'Event capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    bookedSeats: {
      type: Number,
      default: 0,
      min: [0, 'Booked seats cannot be negative']
    },
    status: {
      type: String,
      enum: {
        values: eventStatuses,
        message: 'Status must be Upcoming, Ongoing, Completed, or Cancelled'
      },
      default: 'Upcoming'
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.id;
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      versionKey: false
    }
  }
);

eventSchema.virtual('availableSeats').get(function availableSeats() {
  return Math.max(this.capacity - this.bookedSeats, 0);
});

eventSchema.index({ status: 1, category: 1, date: 1 });
eventSchema.index({ title: 'text' });

module.exports = {
  Event: mongoose.model('Event', eventSchema),
  eventStatuses
};
