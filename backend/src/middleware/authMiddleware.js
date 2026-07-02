const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Protect routes - verify token
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'iocl_super_secure_secret_token_2026_refinery_ops');

      const [rows] = await db.query(
        `SELECT u.id, u.username, u.email, u.status, r.name as role 
         FROM users u 
         JOIN roles r ON u.role_id = r.id 
         WHERE u.id = ?`,
        [decoded.id]
      );

      if (rows.length === 0) {
        return res.status(401).json({ message: 'User not found in the system' });
      }

      const user = rows[0];

      if (user.status !== 'Active') {
        return res.status(403).json({ message: 'Your account is deactivated. Contact Admin.' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token validation failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }
};

// Role authorization helper
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user ? req.user.role : 'None'}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };
