const Hub = require('../models/Hub');

/**
 * @desc    Get all hubs
 * @route   GET /api/v1/hubs
 * @access  Public
 */
exports.getAllHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find();
    
    res.status(200).json({
      success: true,
      count: hubs.length,
      hubs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle hub operational status
 * @route   PATCH /api/v1/hubs/:id
 * @access  Agent only
 */
exports.toggleHubStatus = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found'
      });
    }
    
    // Toggle the isOperational status
    hub.isOperational = !hub.isOperational;
    await hub.save();
    
    res.status(200).json({
      success: true,
      message: 'Hub status updated successfully',
      hub
    });
  } catch (error) {
    next(error);
  }
};
