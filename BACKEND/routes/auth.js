const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logActivity = require('../utils/activity');

const router = express.Router();

const createToken = (user) => {
  const payload = {
    id: user._id,
    role: user.role,
  };

  const secretKey = process.env.JWT_SECRET || 'avidus-dev-secret';
  const options = {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  };

  return jwt.sign(payload, secretKey, options);
};

router.post('/login', async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    await logActivity({
      userName: email,
      action: 'Login',
      details: 'Invalid login attempt',
      status: 'Failed',
    });

    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const passwordMatched = await user.comparePassword(password);

  if (!passwordMatched) {
    await logActivity({
      userName: email,
      action: 'Login',
      details: 'Invalid login attempt',
      status: 'Failed',
    });

    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  if (user.status !== 'Active') {
    await logActivity({
      user,
      action: 'Login',
      details: 'Inactive user login blocked',
      status: 'Failed',
    });

    return res.status(403).json({
      success: false,
      message: 'User account is inactive',
    });
  }

  await logActivity({
    user,
    action: 'Login',
    details: `${user.name} logged in`,
  });

  const userData = user.toJSON();
  userData.token = createToken(user);

  return res.json({
    success: true,
    message: 'Login successful',
    data: userData,
  });
});

router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful',
  });
});

module.exports = router;
