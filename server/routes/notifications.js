const express = require('express');
const router = express.Router();
const webpush = require('web-push');
const auth = require('../middleware/auth');
const Subscription = require('../models/Subscription');

webpush.setVapidDetails(
  'mailto:your-email@example.com', // Replace with your email
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// @route   POST api/notifications/subscribe
// @desc    Subscribe a user to push notifications
router.post('/subscribe', auth, async (req, res) => {
  const subscription = req.body;
  try {
    await Subscription.findOneAndUpdate(
      { user: req.user.id },
      { user: req.user.id, subscription: subscription },
      { upsert: true } // Creates a new one if it doesn't exist
    );
    res.status(201).json({ msg: 'Subscription saved' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;