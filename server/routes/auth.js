const express = require('express');
const router = express.Router();
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @route   POST api/auth/google-signin
// @desc    Authenticate student & get token
router.post('/google-signin', async (req, res) => {
  const { token } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { name, email } = ticket.getPayload();

    // --- THIS IS THE TEST ---
    console.log('Email received from Google:', email);

    if (!email.endsWith('@kiit.ac.in')) {
      return res.status(401).json({ msg: 'Access Denied: Please use your KIIT email.' });
    }

    let user = await User.findOne({ email });
    if (!user) {
      const rollNumber = email.split('@')[0];
      user = new User({ name, email, rollNumber });
      await user.save();
    }

    const payload = { user: { id: user.id } };
    const jwtToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token: jwtToken });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
});

module.exports = router;