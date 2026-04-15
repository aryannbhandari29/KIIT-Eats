const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  vendor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Vendor', 
    required: true 
  },
  items: [
    {
      menuItem: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'MenuItem', 
        required: true 
      },
      quantity: { 
        type: Number, 
        required: true 
      },
    },
  ],
  totalAmount: { 
    type: Number, 
    required: true 
  },
  orderStatus: { 
    type: String, 
    default: 'Received' 
  },
  receiptId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  rating: { 
    type: Number, 
    min: 1, 
    max: 5 
  },
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

module.exports = mongoose.model('Order', OrderSchema);
