const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const vendorAuth = require('../middleware/vendorAuth');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Vendor = require('../models/Vendor');

// @route   POST api/orders
// @desc    Create a new order
router.post('/', auth, async (req, res) => {
  const { items, vendorId } = req.body;
  try {
    let totalAmount = 0;
    const processedItems = [];
    for (const item of items) {
      const menuItem = await MenuItem.findById(item._id);
      if (!menuItem) {
        return res.status(404).json({ msg: `Menu item not found` });
      }
      totalAmount += menuItem.price * item.quantity;
      processedItems.push({ menuItem: item._id, quantity: item.quantity });
    }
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

// All other routes for getting orders...
router.get('/myorders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('vendor', 'name')
      .populate('items.menuItem', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/vendor', vendorAuth, async (req, res) => {
  try {
    const orders = await Order.find({ vendor: req.vendor.id })
      .populate('user', 'name')
      .populate('items.menuItem', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.put('/:id/status', vendorAuth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Received', 'Preparing', 'Ready for Pickup', 'Completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ msg: 'Invalid status' });
  }
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }
    if (order.vendor.toString() !== req.vendor.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }
    order.orderStatus = status;
    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;