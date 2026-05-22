require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Task.deleteMany(), ActivityLog.deleteMany()]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@avidus.com',
    password: 'admin123',
    role: 'Admin',
    status: 'Active',
  });

  const user = await User.create({
    name: 'Regular User',
    email: 'user@avidus.com',
    password: 'user123',
    role: 'User',
    status: 'Active',
  });

  await Task.create([
    {
      title: 'Design Homepage',
      description: 'Create the homepage design',
      status: 'Completed',
      priority: 'High',
      assignedTo: user.name,
      createdBy: user._id,
    },
    {
      title: 'API Integration',
      description: 'Connect React screens to protected API endpoints',
      status: 'In Progress',
      priority: 'High',
      assignedTo: admin.name,
      createdBy: admin._id,
    },
  ]);

  await ActivityLog.create({
    user: admin._id,
    userName: admin.name,
    action: 'Seed Data',
    details: 'Initial users and tasks created',
  });

  console.log('Seed complete');
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
