const jwt = require('../utils/jwt');
const userService = require('../service/userService')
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
const authorizePermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {

      console.log("The user object is:", req.user);

      // Fetch the role permission 
      const rolePermission = await userService.rolePermissions(req.user.roleId);
      if (!rolePermission) {
        return res.status(403).json({ error: 'No role found for this user in the club.' });
      }

      if (!rolePermission.includes(requiredPermission)) {
        return res.status(403).json({ error: 'Access denied. Missing permission.' });
      }

      next();
    } catch (err) {
      console.error('Authorization Error:', err);
      return res.status(401).json({ error: 'Unauthorized access' });
    }
  };
};


module.exports = { authMiddleware, authorizePermission };
