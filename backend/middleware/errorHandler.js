/**
 * Global error handler middleware — registered LAST in server.js.
 * Converts raw Mongoose / Express errors into clean structured JSON.
 * Never exposes stack traces, database credentials, or password hashes.
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal server error';

  // ── Mongoose: duplicate key (e.g. unique email) ──────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // ── Mongoose: schema validation failure ──────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map(e => e.message);
    message = messages.join('. ');
  }

  // ── Mongoose: invalid ObjectId (CastError) ───────────────────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid MongoDB ID';
  }

  // ── JWT errors (belt-and-suspenders; authGuard already handles these) ────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
