const mongoose = require('mongoose');
const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
});
module.exports = mongoose.model('MenuItem', MenuItemSchema);