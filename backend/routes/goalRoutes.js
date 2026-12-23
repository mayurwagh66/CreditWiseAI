const express = require('express');
const FinancialGoal = require('../models/FinancialGoal');
const { protect } = require('../middleware/authMiddleware');
const { buildGoalFromTemplate, GOAL_TEMPLATES } = require('../services/goalPlannerService');

const router = express.Router();

// GET /api/goals/templates
router.get('/templates', protect, (req, res) => {
  const templates = Object.entries(GOAL_TEMPLATES).map(([key, tpl]) => ({
    goalType: key,
    title: tpl.title,
    description: tpl.description,
    defaultMonths: tpl.defaultMonths,
  }));
  res.json({ success: true, templates });
});

// POST /api/goals
router.post('/', protect, async (req, res, next) => {
  try {
    const { goalType, targetDate, title, targetAmount } = req.body;
    if (!goalType || !GOAL_TEMPLATES[goalType]) {
      return res.status(400).json({ success: false, message: 'Please select a valid goal type.' });
    }
    const goalData = buildGoalFromTemplate(goalType, targetDate, title, targetAmount);
    const goal = await FinancialGoal.create({ userId: req.user._id, ...goalData });
    return res.status(201).json({ success: true, goal });
  } catch (error) {
    return next(error);
  }
});

// GET /api/goals
router.get('/', protect, async (req, res, next) => {
  try {
    const goals = await FinancialGoal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, goals });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/goals/:id/progress
router.patch('/:id/progress', protect, async (req, res, next) => {
  try {
    const { taskId, completed } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    let found = false;
    let totalTasks = 0;
    let doneTasks = 0;
    const completedIds = [];

    goal.milestones.forEach((m) => {
      m.tasks.forEach((t) => {
        totalTasks += 1;
        if (t.taskId === taskId) {
          t.completed = Boolean(completed);
          t.completedAt = t.completed ? new Date() : null;
          found = true;
        }
        if (t.completed) {
          doneTasks += 1;
          completedIds.push(t.taskId);
        }
      });
    });

    if (!found) {
      return res.status(404).json({ success: false, message: 'Task not found in this goal.' });
    }

    goal.completedTasks = completedIds;
    goal.progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    goal.status = goal.progress === 100 ? 'completed' : 'active';
    await goal.save();

    return res.json({ success: true, goal });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/goals/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const goal = await FinancialGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    return res.json({ success: true, message: 'Goal deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
