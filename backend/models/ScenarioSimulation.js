const mongoose = require('mongoose');

const scenarioSimulationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    scenarioType: {
      type: String,
      enum: [
        'credit_utilization',
        'income_decrease',
        'medical_expense',
        'household_emergency',
        'new_loan',
        'temporary_income_loss',
        'expense_increase',
        'minimum_due_trap',
        'loan_readiness',
      ],
      required: true,
    },
    inputValues: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    calculatedResults: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    recommendations: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

scenarioSimulationSchema.index({ userId: 1, scenarioType: 1, createdAt: -1 });

module.exports = mongoose.model('ScenarioSimulation', scenarioSimulationSchema);
