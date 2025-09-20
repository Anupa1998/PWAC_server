const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');

const verifyToken = (requiredRoles = []) => {
  return async (req, res, next) => {
    try {
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(403).json({ message: 'Access Denied, no token provided' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      const user = await User.findById(decoded.userId); // 🔥 FIXED

      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }

      if (requiredRoles.length && !requiredRoles.includes(user.role)) {
        return res.status(403).json({ message: 'You have no access here.' });
      }

      next();

    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Invalid token' });
      } else if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token has expired' });
      }
      return res.status(500).json({ message: 'Internal server error!' });
    }
  }
};

module.exports = verifyToken;



