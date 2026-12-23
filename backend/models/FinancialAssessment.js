const mongoose = require('mongoose');

const financialAssessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    monthlyIncome: { type: Number, required: true, min: 0 },
    monthlyExpenses: { type: Number, required: true, min: 0 },
    existingEMI: { type: Number, default: 0, min: 0 },
    savings: { type: Number, default: 0, min: 0 },
    creditLimit: { type: Number, default: 0, min: 0 },
    outstandingBalance: { type: Number, default: 0, min: 0 },
    selfReportedMissedPayments: { type: Number, default: 0, min: 0 },
    hasCreditHistory: { type: Boolean, default: false },
    employmentType: {
      type: String,
      enum: ['salaried', 'self_employed', 'student', 'freelancer', 'other'],
      default: 'salaried',
    },
    readinessScore: { type: Number, default: 0, min: 0, max: 100 },
    readinessLabel: { type: String, default: 'Needs Review' },
    monthlyBuffer: { type: Number, default: 0 },
    emergencyMonthsCovered: { type: Number, default: 0 },
    emiToIncomeRatio: { type: Number, default: 0 },
    savingsRate: { type: Number, default: 0 },
    insights: { type: [String], default: [] },
  },
  { timestamps: true }
);

financialAssessmentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('FinancialAssessment', financialAssessmentSchema);
