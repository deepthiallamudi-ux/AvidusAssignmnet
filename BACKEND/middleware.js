const jwt = require('jsonwebtoken');
const User = require('./models/User');

const protect = async (req, res, next) => {
  let token = '';

  if (req.headers.authorization) {
    const authHeader = req.headers.authorization;

    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided',
    });
  }

  try {s
    const secretKey = process.env.JWT_SECRET || 'avidus-dev-secret';
    const decoded = jwt.verify(token, secretKey);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.status !== 'Active') {
      return res.status(401).json({
        success: false,
        message: 'User is not active',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'User not found',
    });
  }

  if (req.user.role !== 'Admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  next();
};

module.exports = {
  protect,
  adminOnly,
  verifyToken: protect,
  isAdmin: adminOnly,
};
