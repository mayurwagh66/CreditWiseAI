const mongoose = require('mongoose');

const challengeTaskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    phase: { type: String, enum: ['30_days', '60_days', '90_days'], required: true },
    dayLabel: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    badge: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    duration: { type: Number, default: 90 },
    title: { type: String, default: '30-60-90 Day Credit Improvement Challenge' },
    startedAt: { type: Date, default: Date.now },
    tasks: { type: [challengeTaskSchema], default: [] },
    completedTasks: { type: [String], default: [] },
    earnedBadges: { type: [String], default: [] },
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Challenge', challengeSchema);
