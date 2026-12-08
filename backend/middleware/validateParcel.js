/**
 * Parcel booking validation middleware
 * Validates POST /api/v1/parcels request body
 * Checks: destinationCity, weightKg, serviceType
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;
  
  const errors = [];
  
  // Validate destinationCity
  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string');
  }
  
  // Validate weightKg
  if (weightKg === undefined || weightKg === null) {
    errors.push('weightKg is required');
  } else if (typeof weightKg !== 'number' || isNaN(weightKg) || weightKg <= 0) {
    errors.push('weightKg must be a valid positive number');
  }
  
  // Validate serviceType
  if (!serviceType) {
    errors.push('serviceType is required');
  } else if (!['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be either "standard" or "express"');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  next();
};

module.exports = validateParcel;
