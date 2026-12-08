const jwt = require('jsonwebtoken');

/**
 * Generate JWT token with 1-hour expiry
 * @param {Object} payload - { id, role }
 * @returns {String} JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });
};

module.exports = generateToken;
