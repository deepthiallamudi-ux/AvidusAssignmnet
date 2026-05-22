const express = require('express');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware');
const logActivity = require('../utils/activity');

const router = express.Router();

router.get('/', protect, adminOnly, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select('-password');

  res.json({
    success: true,
    message: 'Users retrieved successfully',
    data: users,
  });
});

router.get('/:id', protect, async (req, res) => {
  const isAdmin = req.user.role === 'Admin';
  const isOwnProfile = req.user.id === req.params.id;

  if (!isAdmin && !isOwnProfile) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  return res.json({
    success: true,
    message: 'User retrieved successfully',
    data: user,
  });
});

router.post('/', protect, adminOnly, async (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const role = req.body.role || 'User';
  const status = req.body.status || 'Active';

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required',
    });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists',
    });
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    status,
  });

  await logActivity({
    user: req.user,
    action: 'Created User',
    details: `${req.user.name} created ${user.name}`,
  });

  return res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: user,
  });
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const updates = {};

  if (req.body.name) {
    updates.name = req.body.name;
  }

  if (req.body.email) {
    updates.email = req.body.email;
  }

  if (req.body.role) {
    updates.role = req.body.role;
  }

  if (req.body.status) {
    updates.status = req.body.status;
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  await logActivity({
    user: req.user,
    action: 'Updated User',
    details: `${req.user.name} updated ${user.name}`,
  });

  return res.json({
    success: true,
    message: 'User updated successfully',
    data: user,
  });
});

router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  const status = req.body.status;

  if (status !== 'Active' && status !== 'Inactive') {
    return res.status(400).json({
      success: false,
      message: 'Status must be Active or Inactive',
    });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  await logActivity({
    user: req.user,
    action: 'Updated User Status',
    details: `${req.user.name} set ${user.name} to ${status}`,
  });

  return res.json({
    success: true,
    message: 'User status updated successfully',
    data: user,
  });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (req.user.id === req.params.id) {
    return res.status(400).json({
      success: false,
      message: 'Admins cannot delete their own account',
    });
  }

  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  await logActivity({
    user: req.user,
    action: 'Deleted User',
    details: `${req.user.name} deleted ${user.name}`,
  });

  return res.json({
    success: true,
    message: 'User deleted successfully',
    data: user,
  });
});

module.exports = router;
