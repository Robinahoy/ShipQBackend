const jwt = require('../utils/jwt');

// Middleware to verify token and attach user to req
const authMiddleware = async (req, res, next) => {
  try {
    const decoded = await jwt.verifyToken(req);
    req.user = decoded; // Attach user info to req
    console.log("The decoded token is:", decoded);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or missing token' });
  }
};

// Middleware to check role from decoded user
const authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // req.user should already be set by authMiddleware
      if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
      }
      next();
    } catch (err) {
      return res.status(401).json({ error: err.message });
    }
  };
};

module.exports = { authMiddleware, authorizeRole };
