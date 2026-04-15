const express = require('express');
const router = express.Router();
const vendorAuth = require('../middleware/vendorAuth');
const MenuItem = require('../models/MenuItem');

// @route   POST api/menu
// @desc    Add a new menu item
// @access  Private (Vendor)
router.post('/', vendorAuth, async (req, res) => {
  const { name, price, isAvailable } = req.body;
  try {
    const newItem = new MenuItem({
      name,
      price,
      isAvailable,
      vendor: req.vendor.id,
    });
    const menuItem = await newItem.save();
    res.json(menuItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/menu/:id
// @desc    Update a menu item
// @access  Private (Vendor)
router.put('/:id', vendorAuth, async (req, res) => {
  const { name, price, isAvailable } = req.body;
  try {
    let menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) return res.status(404).json({ msg: 'Menu item not found' });
    if (menuItem.vendor.toString() !== req.vendor.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }
    menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: { name, price, isAvailable } },
      { new: true }
    );
    res.json(menuItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/menu/:id
// @desc    Delete a menu item
// @access  Private (Vendor)
router.delete('/:id', vendorAuth, async (req, res) => {
  try {
    let menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) return res.status(404).json({ msg: 'Menu item not found' });
    if (menuItem.vendor.toString() !== req.vendor.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Menu item removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;