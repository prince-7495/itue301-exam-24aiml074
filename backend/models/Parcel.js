const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    unique: true,
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required']
  },
  originHubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hub',
    required: [true, 'Origin hub is required']
  },
  destinationCity: {
    type: String,
    required: [true, 'Destination city is required'],
    trim: true
  },
  weightKg: {
    type: Number,
    required: [true, 'Weight is required'],
    min: [0.1, 'Weight must be at least 0.1 kg']
  },
  serviceType: {
    type: String,
    enum: ['standard', 'express'],
    required: [true, 'Service type is required']
  },
  status: {
    type: String,
    enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'booked'
  },
  charge: {
    type: Number,
    required: [true, 'Charge is required']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Parcel', parcelSchema);
