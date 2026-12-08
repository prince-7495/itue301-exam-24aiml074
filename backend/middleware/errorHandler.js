/**
 * Global error handler middleware
 * Must be registered LAST in server.js
 * Handles all uncaught errors and returns structured JSON
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  
  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map(e => e.message);
    message = errors.join(', ');
  }
  
  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }
  
  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
