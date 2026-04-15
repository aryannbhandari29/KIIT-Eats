const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Vendor = require('../models/Vendor');
const MenuItem = require('../models/MenuItem');

// @route   GET api/vendors
// @desc    Get all vendors
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const vendors = await Vendor.find();
    res.json(vendors);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/vendors/:id
// @desc    Get a single vendor and its menu
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ msg: 'Vendor not found' });
    }
    const menuItems = await MenuItem.find({ vendor: req.params.id });
    res.json({ vendor, menuItems });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/vendors/nearest
// @desc    Find the nearest vendor
// @access  Private
router.post('/nearest', auth, async (req, res) => {
  const { longitude, latitude } = req.body;
  if (!longitude || !latitude) {
    return res.status(400).json({ msg: 'Coordinates are required' });
  }
  try {
    const nearestVendor = await Vendor.findOne({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: 5000, // 5km radius
        },
      },
    });
    if (!nearestVendor) {
      return res.status(404).json({ msg: 'No food courts found nearby' });
    }
    res.json(nearestVendor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
