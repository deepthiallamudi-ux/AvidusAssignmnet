const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const { protect, adminOnly } = require('../middleware');

const router = express.Router();

router.get('/', protect, adminOnly, async (req, res) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, message: 'Activity logs retrieved successfully', data: logs });
});

module.exports = router;
