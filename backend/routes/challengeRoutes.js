const express = require('express');
const Challenge = require('../models/Challenge');
const { protect } = require('../middleware/authMiddleware');
const { getDefaultChallengeTasks } = require('../services/goalPlannerService');

const router = express.Router();

// GET /api/challenges
router.get('/', protect, async (req, res, next) => {
  try {
    let challenge = await Challenge.findOne({ userId: req.user._id });
    if (!challenge) {
      challenge = await Challenge.create({
        userId: req.user._id,
        tasks: getDefaultChallengeTasks(),
      });
    }
    return res.json({ success: true, challenge });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/challenges/:id/progress
router.patch('/:id/progress', protect, async (req, res, next) => {
  try {
    const { taskId, completed } = req.body;
    const challenge = await Challenge.findOne({ _id: req.params.id, userId: req.user._id });
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    let found = false;
    const completedIds = [];
    const earnedBadges = [];

    challenge.tasks.forEach((t) => {
      if (t.taskId === taskId) {
        t.completed = Boolean(completed);
        t.completedAt = t.completed ? new Date() : null;
        found = true;
      }
      if (t.completed) {
        completedIds.push(t.taskId);
        if (t.badge) earnedBadges.push(t.badge);
      }
    });

    if (!found) {
      return res.status(404).json({ success: false, message: 'Task not found in challenge.' });
    }

    challenge.completedTasks = completedIds;
    challenge.earnedBadges = Array.from(new Set(earnedBadges));
    challenge.progress =
      challenge.tasks.length > 0 ? Math.round((completedIds.length / challenge.tasks.length) * 100) : 0;

    await challenge.save();
    return res.json({ success: true, challenge });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
