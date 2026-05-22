const express = require('express');
const User = require('../models/User');
const Task = require('../models/Task');
const { protect, adminOnly } = require('../middleware');

const router = express.Router();

router.get('/', protect, adminOnly, async (req, res) => {
  const [totalUsers, activeUsers, totalTasks, completedTasks, pendingTasks] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: 'Active' }),
    Task.countDocuments(),
    Task.countDocuments({ status: 'Completed' }),
    Task.countDocuments({ status: 'Pending' }),
  ]);

  res.json({
    success: true,
    message: 'Analytics data retrieved successfully',
    data: {
      totalUsers,
      activeUsers,
      totalTasks,
      completedTasks,
      pendingTasks,
    },
  });
});

module.exports = router;
