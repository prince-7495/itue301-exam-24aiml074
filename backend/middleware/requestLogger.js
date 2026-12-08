/**
 * Global request logger middleware
 * Logs every incoming request with method, path, status code, and response time
 * Format: [METHOD] [PATH] [STATUS] [TIME ms]
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`);
  });
  
  next();
};

module.exports = requestLogger;
