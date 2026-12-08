const express = require('express');
const router = express.Router();
const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

// POST /api/v1/parcels - Book a parcel (customer only)
router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);

// GET /api/v1/parcels/my - Get logged-in customer's parcels (customer only)
router.get('/my', authGuard, authorize('customer'), getMyParcels);

// PATCH /api/v1/parcels/:id/cancel - Cancel parcel (owner only)
router.patch('/:id/cancel', authGuard, cancelParcel);

// PATCH /api/v1/parcels/:id/status - Update parcel status (agent only)
router.patch('/:id/status', authGuard, authorize('agent'), updateParcelStatus);

module.exports = router;
