const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ user, userName, action, details, status = 'Success' }) => {
  await ActivityLog.create({
    user: user?._id,
    userName: user?.name || userName || 'Unknown User',
    action,
    details,
    status,
  });
};

module.exports = logActivity;
