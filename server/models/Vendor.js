const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  isOpen: { 
    type: Boolean, 
    default: true 
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
    },
  },
  averageRating: { 
    type: Number, 
    default: 0 
  },
  ratingCount: { 
    type: Number, 
    default: 0 
  },
});

// Create a 2dsphere index for fast geospatial queries
VendorSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Vendor', VendorSchema);
