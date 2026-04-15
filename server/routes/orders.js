// This function wrapper allows us to pass the 'io' object from index.js
module.exports = function(io) {
  const mongoose = require('mongoose'); // ADDED: Required for ObjectId casting
  const express = require('express');
  const router = express.Router();
  const auth = require('../middleware/auth');
  const vendorAuth = require('../middleware/vendorAuth');
  const Order = require('../models/Order');
  const MenuItem = require('../models/MenuItem');
  const Vendor = require('../models/Vendor');
  const webpush = require('web-push');
  const Subscription = require('../models/Subscription');

  // @route   POST api/orders
  // @desc    Create a new order
  // @access  Private (Student)
  router.post('/', auth, async (req, res) => {
    const { items, vendorId } = req.body;
    try {
      // --- FIX: Check if the vendor is open before accepting an order ---
      const vendor = await Vendor.findById(vendorId);
      if (!vendor || !vendor.isOpen) {
        return res.status(400).json({ msg: 'This food court is currently closed and not accepting orders.' });
      }
      // -----------------------------------------------------------------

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

      const populatedOrder = await Order.findById(order._id)
        .populate('user', 'name')
        .populate('items.menuItem', 'name');
      
      io.emit('newOrder', populatedOrder);

      res.json(order);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   GET api/orders/vendor
  // @desc    Get ACTIVE orders for a specific vendor
  router.get('/vendor', vendorAuth, async (req, res) => {
    try {
      const orders = await Order.find({ 
        vendor: req.vendor.id,
        orderStatus: { $ne: 'Completed' } // $ne means "not equal to"
      })
        .populate('user', 'name')
        .populate('items.menuItem', 'name')
        .sort({ createdAt: -1 });
      res.json(orders);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   GET api/orders/vendor/history
  // @desc    Get COMPLETED orders for a specific vendor
  router.get('/vendor/history', vendorAuth, async (req, res) => {
    try {
      const orders = await Order.find({ 
        vendor: req.vendor.id,
        orderStatus: 'Completed'
      })
        .populate('user', 'name')
        .populate('items.menuItem', 'name')
        .sort({ createdAt: -1 });
      res.json(orders);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });
  
  // @route   GET api/orders/myorders
  // @desc    Get all orders for the logged-in user
  router.get('/myorders', auth, async (req, res) => {
    try {
      // FIX: Explicitly cast the user ID to MongoDB's ObjectId format
      const userId = new mongoose.Types.ObjectId(req.user.id);

      const orders = await Order.find({ user: userId }) // Use the cast ID for the query
        .populate('vendor', 'name')
        .populate('items.menuItem', 'name price')
        .sort({ createdAt: -1 });

      // ADDED LOG: Print results to the server terminal (VS Code)
      console.log("Orders Found and Ready to Send:", orders.length, orders); 
      
      // FIX: Explicitly return 200 OK with the array (even if empty) to prevent 204 error
      return res.status(200).json(orders); 

    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   PUT api/orders/:id/status
  // @desc    Update order status and send notification
  router.put('/:id/status', vendorAuth, async (req, res) => {
    const { status } = req.body;
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ msg: 'Order not found' });
      if (order.vendor.toString() !== req.vendor.id) {
        return res.status(401).json({ msg: 'Not authorized' });
      }
      order.orderStatus = status;
      await order.save();
      
      const userSubscription = await Subscription.findOne({ user: order.user });
      if (userSubscription) {
        const payload = JSON.stringify({
          title: 'Order Status Updated!',
          body: `Your order #${order.receiptId} is now ${status}.`,
        });
        webpush.sendNotification(userSubscription.subscription, payload)
          .catch(err => console.error('Error sending notification:', err));
      }
      res.json(order);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  return router;
};