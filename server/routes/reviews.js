const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const Vendor = require('../models/Vendor');

// @route   PUT api/reviews/:orderId
// @desc    Submit a rating for a completed order
// @access  Private (Student)
router.put('/:orderId', auth, async (req, res) => {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ msg: 'Rating must be a number between 1 and 5.' });
  }

  try {
    const order = await Order.findById(req.params.orderId);

    // --- Security & Logic Checks ---
    if (!order) {
      return res.status(404).json({ msg: 'Order not found.' });
    }
    if (order.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'You are not authorized to review this order.' });
    }
    if (order.orderStatus !== 'Completed') {
      return res.status(400).json({ msg: 'You can only review completed orders.' });
    }
    if (order.rating) {
      return res.status(400).json({ msg: 'This order has already been rated.' });
    }
    // --------------------------------

    // Save the rating to the order
    order.rating = rating;
    await order.save();

    // Now, update the vendor's average rating
    const vendor = await Vendor.findById(order.vendor);
    if (vendor) {
        const totalRatingValue = (vendor.averageRating * vendor.ratingCount) + rating;
        vendor.ratingCount++;
        vendor.averageRating = totalRatingValue / vendor.ratingCount;
        await vendor.save();
    }

    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;