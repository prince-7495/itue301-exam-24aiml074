const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Hub name is required'],
    trim: true,
    unique: true
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true
  },
  pincode: {
    type: String,
    required: [true, 'Pincode is required'],
    trim: true,
    match: [/^\d{6}$/, 'Pincode must be exactly 6 digits (e.g. 395007)']
  },
  isOperational: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Hub', hubSchema);
