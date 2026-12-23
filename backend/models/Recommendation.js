const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CreditReport',
      default: null,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'utilization',
        'repayment',
        'enquiries',
        'emi_burden',
        'overdue',
        'cashflow',
        'first_credit',
        'general',
      ],
    },
    title: { type: String, required: true },
    issue: { type: String, required: true },
    suggestion: { type: String, required: true },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    source: {
      type: String,
      enum: ['rule_engine', 'ai_generated'],
      default: 'rule_engine',
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

recommendationSchema.index({ userId: 1, priority: 1, createdAt: -1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
