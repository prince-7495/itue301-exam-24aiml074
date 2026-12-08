const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Generate a unique tracking ID.
 * Format: SP + base-36 timestamp + 4 random uppercase chars
 * Example: SPLX1Y2Z3A4B
 */
const generateTrackingId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SP${timestamp}${random}`;
};

/**
 * Server-side charge calculation — client value is ALWAYS ignored.
 * Standard : charge = 50 + (20 × weightKg)
 * Express  : charge = (50 + (20 × weightKg)) × 1.5
 * Result rounded to nearest rupee.
 *
 * Examples:
 *   2 kg standard → 50 + 40 = ₹90
 *   2 kg express  → 90 × 1.5 = ₹135
 */
const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + (20 * weightKg);
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base);
};

// Forward-only delivery status flow (cancelled is handled separately)
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * @desc    Book a new parcel
 * @route   POST /api/v1/parcels
 * @access  Customer only
 */
exports.bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // 1. Verify origin hub exists
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub not found'
      });
    }

    // 2. Verify hub is operational
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub is not operational'
      });
    }

    // 3. Server calculates charge — never trust client value
    const charge = calculateCharge(weightKg, serviceType);

    // 4. Generate unique tracking ID (server-controlled)
    const trackingId = generateTrackingId();

    // 5. Associate parcel with the authenticated customer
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

    // 6. Return with hub details populated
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
 * @desc    Get the logged-in customer's parcels
 * @route   GET /api/v1/parcels/my
 * @access  Customer only
 */
exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel
      .find({ customerId: req.user.id })
      .populate('originHubId', 'name city')   // hub name and city only
      .sort({ createdAt: -1 });               // newest first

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
 * @desc    Cancel customer's own parcel (booked status only)
 * @route   PATCH /api/v1/parcels/:id/cancel
 * @access  Owner only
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

    // Ownership check
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only cancel your own parcels.'
      });
    }

    // Business rule: only booked parcels can be cancelled
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled'
      });
    }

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
 * @desc    Move parcel status one step forward in the delivery flow
 * @route   PATCH /api/v1/parcels/:id/status
 * @access  Agent only
 *
 * Allowed flow: booked → in-transit → out-for-delivery → delivered
 * Backward, skip, and post-delivered transitions are all rejected.
 * Cancelled parcels cannot be moved through the delivery flow.
 */
exports.updateParcelStatus = async (req, res, next) => {
  try {
    const { status: newStatus } = req.body;

    // Validate the requested status is in the flow
    if (!newStatus || !STATUS_FLOW.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${STATUS_FLOW.join(', ')}`
      });
    }

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    // Cancelled parcels cannot re-enter the delivery flow
    if (parcel.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cancelled parcels cannot be updated'
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const newIndex = STATUS_FLOW.indexOf(newStatus);

    // Strict forward-only: new index must be exactly currentIndex + 1
    if (newIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: "${parcel.status}" → "${newStatus}". Parcels must move forward one step at a time.`
      });
    }

    parcel.status = newStatus;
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
