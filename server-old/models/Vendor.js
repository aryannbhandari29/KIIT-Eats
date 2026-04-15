const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isOpen: { type: Boolean, default: true },
  location: {
    type: {
      type: String,
      enum: ['Point'], // 'location.type' must be 'Point'
      // 'required' is removed from here
    },
    coordinates: {
      type: [Number], // Array of numbers for [longitude, latitude]
      // 'required' is removed from here
    },
  },
});

// Create a 2dsphere index for geospatial queries
VendorSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Vendor', VendorSchema);