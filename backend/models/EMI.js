const mongoose = require('mongoose');

const emiSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    paymentName: {
      type: String,
      required: [true, 'Payment name is required'],
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      enum: ['credit_card', 'home_loan', 'car_loan', 'personal_loan', 'education_loan', 'other'],
      default: 'credit_card',
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [1, 'Amount must be greater than zero'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    recurringDay: {
      type: Number,
      min: 1,
      max: 31,
      default: null,
    },
    isRecurring: {
      type: Boolean,
      default: true,
    },
    lender: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue'],
      default: 'pending',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      maxlength: 300,
      default: '',
    },
    reminderSettings: {
      emailEnabled: { type: Boolean, default: true },
      daysBefore: { type: Number, default: 3, min: 0, max: 14 },
      lastReminderSentAt: { type: Date, default: null },
    },
    paymentLogs: {
      type: [
        {
          paidAt: { type: Date, default: Date.now },
          amount: Number,
          note: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

emiSchema.index({ userId: 1, dueDate: 1 });
emiSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model('EMI', emiSchema);
