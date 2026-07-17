const jwt = require('jsonwebtoken');

const adminAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      
      // Admin must have role === 'admin'
      if (decoded.role === 'admin') {
        const User = require('../models/user');
        const user = await User.findById(decoded.userId).select('_id role');
        if (user && user.role === 'admin') {
          req.user = { userId: user._id.toString(), role: user.role };
          req.admin = decoded;
          return next();
        }
      }
      
      // Or check Admin model (using decoded.id)
      if (decoded.id) {
        const Admin = require('../models/admin');
        const admin = await Admin.findById(decoded.id);
        if (admin) {
          req.user = { userId: admin._id.toString(), role: 'admin' };
          req.admin = decoded;
          return next();
        }
      }
      
      return res.status(403).json({ message: 'Access denied: Admin role required' });
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const userAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const userId = decoded.userId || decoded.id;
      if (!userId) {
        return res.status(401).json({ message: 'Not authorized, invalid token structure' });
      }
      
      const User = require('../models/user');
      const user = await User.findById(userId).select('_id role');
      if (user) {
        req.user = { userId: user._id.toString(), role: user.role };
        return next();
      }
      
      const Admin = require('../models/admin');
      const admin = await Admin.findById(userId);
      if (admin) {
        req.user = { userId: admin._id.toString(), role: 'admin' };
        return next();
      }
      
      return res.status(401).json({ message: 'Not authorized' });
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { adminAuth, userAuth };