const jwt = require('jsonwebtoken');

// This function checks for a valid vendor token on a request
module.exports = function (req, res, next) {
  // Get token from header
  const token = req.header('x-auth-token');

  // Check if not token
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.vendor = decoded.vendor; // Set req.vendor for the next function to use
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};
