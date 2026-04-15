const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');

// @route   POST api/vendor-auth/register
// @desc    Register a new vendor
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let vendor = await Vendor.findOne({ email });
    if (vendor) {
      return res.status(400).json({ msg: 'A vendor with this email already exists' });
    }
    vendor = new Vendor({ name, email, password });
    const salt = await bcrypt.genSalt(10);
    vendor.password = await bcrypt.hash(password, salt);
    await vendor.save();
    res.status(201).json({ msg: 'Vendor registered successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/vendor-auth/login
// @desc    Authenticate vendor & get token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let vendor = await Vendor.findOne({ email });
    if (!vendor) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const payload = { vendor: { id: vendor.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
