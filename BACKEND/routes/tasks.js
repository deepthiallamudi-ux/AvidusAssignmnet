const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middleware');
const logActivity = require('../utils/activity');

const router = express.Router();

const canManageTask = (user, task) => {
  if (user.role === 'Admin') {
    return true;
  }

  if (task.createdBy.toString() === user.id) {
    return true;
  }

  return false;
};

router.get('/', protect, async (req, res) => {
  let searchQuery = {};

  if (req.user.role !== 'Admin') {
    searchQuery = { createdBy: req.user._id };
  }

  const tasks = await Task.find(searchQuery)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    message: 'Tasks retrieved successfully',
    data: tasks,
  });
});

router.get('/:id', protect, async (req, res) => {
  const task = await Task.findById(req.params.id).populate('createdBy', 'name email');

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  const allowed = canManageTask(req.user, task);

  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  return res.json({
    success: true,
    message: 'Task retrieved successfully',
    data: task,
  });
});

router.post('/', protect, async (req, res) => {
  const title = req.body.title;
  const description = req.body.description;
  const status = req.body.status;
  const priority = req.body.priority;
  const assignedTo = req.body.assignedTo;
  const dueDate = req.body.dueDate;

  if (!title || !description) {
    return res.status(400).json({
      success: false,
      message: 'Title and description are required',
    });
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    assignedTo,
    dueDate,
    createdBy: req.user._id,
  });

  await logActivity({
    user: req.user,
    action: 'Created Task',
    details: `${req.user.name} created "${task.title}"`,
  });

  return res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

router.put('/:id', protect, async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  const allowed = canManageTask(req.user, task);

  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  if (req.body.title) {
    task.title = req.body.title;
  }

  if (req.body.description) {
    task.description = req.body.description;
  }

  if (req.body.status) {
    task.status = req.body.status;
  }

  if (req.body.priority) {
    task.priority = req.body.priority;
  }

  if (req.body.assignedTo) {
    task.assignedTo = req.body.assignedTo;
  }

  if (req.body.dueDate) {
    task.dueDate = req.body.dueDate;
  }

  await task.save();

  await logActivity({
    user: req.user,
    action: 'Updated Task',
    details: `${req.user.name} updated "${task.title}"`,
  });

  return res.json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

router.delete('/:id', protect, async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  const allowed = canManageTask(req.user, task);

  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  await task.deleteOne();

  await logActivity({
    user: req.user,
    action: 'Deleted Task',
    details: `${req.user.name} deleted "${task.title}"`,
  });

  return res.json({
    success: true,
    message: 'Task deleted successfully',
    data: task,
  });
});

module.exports = router;
