const mongoose = require('mongoose');

const goalMilestoneSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    monthLabel: { type: String, required: true },
    phase: { type: String, default: 'Plan' }, // Plan, Improve, Stabilize, Apply
    title: { type: String, required: true },
    tasks: {
      type: [
        {
          taskId: { type: String, required: true },
          label: { type: String, required: true },
          completed: { type: Boolean, default: false },
          completedAt: { type: Date, default: null },
        },
      ],
      default: [],
    },
  },
  { _id: false }
);

const financialGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    goalType: {
      type: String,
      enum: [
        'home_loan',
        'car_loan',
        'personal_loan',
        'credit_card_upgrade',
        'reduce_utilization',
        'build_habits',
        'first_credit_card',
      ],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    targetAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date, required: true },
    milestones: { type: [goalMilestoneSchema], default: [] },
    completedTasks: { type: [String], default: [] },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    status: { type: String, enum: ['active', 'completed', 'paused'], default: 'active' },
  },
  { timestamps: true }
);

financialGoalSchema.index({ userId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('FinancialGoal', financialGoalSchema);
