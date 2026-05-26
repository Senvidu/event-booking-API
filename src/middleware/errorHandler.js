const AppError = require('../utils/AppError');

const formatJoiErrors = (details) =>
  details.map((detail) => ({
    field: detail.path.join('.'),
    message: detail.message
  }));

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === 'ValidationError') {
    error = new AppError('Validation failed', 400, Object.values(err.errors).map((item) => item.message));
  }

  if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  if (err.code === 11000) {
    error = new AppError('Duplicate value received', 409);
  }

  const statusCode = error.statusCode || 500;
  const response = {
    status: 'error',
    message: statusCode === 500 ? 'Internal server error' : error.message
  };

  if (error.details) {
    response.errors = Array.isArray(error.details) ? error.details : formatJoiErrors(error.details);
  }

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
