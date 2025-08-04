const jwt = require('jsonwebtoken');

exports.signToken = (payload, tokenExpiry) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: tokenExpiry });


//function to verify token and return the decoded value
exports.verifyToken = async (req) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  console.log("Raw Authorization Header:", authHeader); // 🔍

  const headerToken = authHeader && authHeader.startsWith('Bearer ') 
    ? authHeader.split(" ")[1]
    : null;

  const token = headerToken;  
  console.log("Extracted Token:", token); // 🔍

  if (!token) {
    throw new Error("Token is missing from both header and cookie");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (e) {
    if (e.name === 'TokenExpiredError') {
      throw new Error("Token has expired. Please log in again.");
    } else if (e.name === 'JsonWebTokenError') {
      throw new Error("Invalid token. Please provide a valid token.");
    } else {
      throw new Error("Internal server error");
    }
  }
}
  


// Note: Need to add logic to fetch the token from the cookies as well while verifying the token

