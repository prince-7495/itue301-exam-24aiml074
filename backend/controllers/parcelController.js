const Parcel = require('../models/Parcel');

/**
 * Generate unique tracking ID
 */
const generateTrackingId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SP${timestamp}${random}`;
};

/**
 * Calculate parcel charge
 * Standard: ₹50 + ₹20 × weightKg
 * Express: (₹50 + ₹20 × weightKg) × 1.5
 */
const calculateCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + (20 * weightKg);
  return serviceType === 'express' ? Math.round(baseCharge * 1.5) : Math.round(baseCharge);
};

/**
 * @desc    Book a new parcel
 * @route   POST /api/v1/parcels
 * @access  Customer only
 */
exports.bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    
    // Generate tracking ID
    const trackingId = generateTrackingId();
    
    // Calculate charge
    const charge = calculateCharge(weightKg, serviceType);
    
    // Create parcel
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked'
    });
    
    // Populate origin hub details
    await parcel.populate('originHubId', 'name city');
    
    res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      parcel
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get customer's own parcels
 * @route   GET /api/v1/parcels/my
 * @access  Customer only
 */
exports.getMyParcels = async (req, res, next) => {
  try {
    // Filter parcels by authenticated customer's ID
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: parcels.length,
      parcels
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel customer's own parcel
 * @route   PATCH /api/v1/parcels/:id/cancel
 * @access  Owner only (customer who owns the parcel)
 */
exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }
    
    // Verify ownership
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only cancel your own parcels.'
      });
    }
    
    // Update status to cancelled
    parcel.status = 'cancelled';
    await parcel.save();
    
    res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
      parcel
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update parcel status (agent operation)
 * @route   PATCH /api/v1/parcels/:id/status
 * @access  Agent only
 */
exports.updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value. Must be one of: booked, in-transit, out-for-delivery, delivered, cancelled'
      });
    }
    
    const parcel = await Parcel.findById(req.params.id);
    
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }
    
    // Update status
    parcel.status = status;
    await parcel.save();
    
    res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
      parcel
    });
  } catch (error) {
    next(error);
  }
};
