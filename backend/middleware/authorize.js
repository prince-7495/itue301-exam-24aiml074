/**
 * Authorization middleware factory
 * Restricts routes to specific roles
 * Usage: authorize('agent', 'admin')
 * Must be used AFTER authGuard
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated.'
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. Insufficient permissions.'
      });
    }
    
    next();
  };
};

module.exports = authorize;
