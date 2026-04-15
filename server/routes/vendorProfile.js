const express = require('express');
const router = express.Router();
const vendorAuth = require('../middleware/vendorAuth');
const Vendor = require('../models/Vendor');

// @route   GET api/vendor-profile/me
// @desc    Get current vendor's profile
// @access  Private (Vendor)
router.get('/me', vendorAuth, async (req, res) => {
  try {
    // Find vendor by ID from the token, excluding the password
    const vendor = await Vendor.findById(req.vendor.id).select('-password');
    if (!vendor) {
      return res.status(404).json({ msg: 'Vendor not found' });
    }
    res.json(vendor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/vendor-profile
// @desc    Update vendor's profile (e.g., open/closed status)
// @access  Private (Vendor)
router.put('/', vendorAuth, async (req, res) => {
  const { name, isOpen } = req.body;

  const profileFields = {};
  if (name) profileFields.name = name;
  if (isOpen !== undefined) profileFields.isOpen = isOpen;

  try {
    let vendor = await Vendor.findByIdAndUpdate(
      req.vendor.id,
      { $set: profileFields },
      { new: true }
    ).select('-password');

    res.json(vendor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;