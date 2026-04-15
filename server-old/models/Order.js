const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Vendor = require('../models/Vendor'); // Make sure Vendor is imported

// @route   POST api/orders
// @desc    Create a new order
// @access  Private
router.post('/', auth, async (req, res) => {
  const { items, vendorId } = req.body;
  try {
    let totalAmount = 0;
    const processedItems = [];

    // Security: Calculate total price on the backend
    for (const item of items) {
      const menuItem = await MenuItem.findById(item._id);
      if (!menuItem) {
        return res.status(404).json({ msg: `Menu item with id ${item._id} not found` });
      }
      totalAmount += menuItem.price * item.quantity;
      processedItems.push({ menuItem: item._id, quantity: item.quantity });
    }

    // Generate a simple, unique receipt ID
    const receiptId = `KIIT-${Date.now().toString().slice(-6)}`;

    const newOrder = new Order({
      user: req.user.id,
      vendor: vendorId,
      items: processedItems,
      totalAmount,
      receiptId,
    });

    const order = await newOrder.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/orders/myorders
// @desc    Get all orders for the logged-in user
// @access  Private
router.get('/myorders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('vendor', 'name') // Get the vendor's name
      .populate('items.menuItem', 'name price') // Get menu item details
      .sort({ createdAt: -1 }); // Show newest orders first
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;