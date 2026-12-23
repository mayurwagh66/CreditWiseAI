const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    accountType: { type: String, required: true }, // Credit Card, Personal Loan, Auto Loan, Home Loan, Education Loan
    lender: { type: String, default: 'Reported Lender' },
    status: { type: String, enum: ['active', 'closed', 'overdue'], default: 'active' },
    creditLimit: { type: Number, default: 0, min: 0 },
    outstandingBalance: { type: Number, default: 0, min: 0 },
    monthlyEMI: { type: Number, default: 0, min: 0 },
    missedPayments: { type: Number, default: 0, min: 0 },
    openedDate: { type: String, default: '' },
  },
  { _id: false }
);

const scoreHistoryPointSchema = new mongoose.Schema(
  {
    month: { type: String, required: true },
    score: { type: Number, required: true, min: 300, max: 900 },
  },
  { _id: false }
);

const creditReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bureau: {
      type: String,
      default: 'Simulated Demo Bureau',
    },
    reportType: {
      type: String,
      enum: ['UPLOADED_PDF', 'SIMULATED_DEMO', 'MANUAL_ENTRY'],
      required: true,
    },
    creditScore: {
      type: Number,
      default: null,
      min: 300,
      max: 900,
    },
    scoreChangeLastMonth: {
      type: Number,
      default: null,
    },
    scoreHistory: {
      type: [scoreHistoryPointSchema],
      default: [],
    },
    creditLimit: {
      type: Number,
      default: 0,
      min: 0,
    },
    outstandingBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditUtilization: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalLoans: {
      type: Number,
      default: 0,
      min: 0,
    },
    activeLoans: {
      type: Number,
      default: 0,
      min: 0,
    },
    missedPayments: {
      type: Number,
      default: 0,
      min: 0,
    },
    overdueAccounts: {
      type: Number,
      default: 0,
      min: 0,
    },
    recentEnquiries: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentHistory: {
      onTimePercentage: { type: Number, default: 100, min: 0, max: 100 },
      statusLabel: { type: String, default: 'No Data' },
      monthlyHistory: {
        type: [
          {
            month: String,
            status: { type: String, enum: ['on_time', 'late', 'missed'] },
          },
        ],
        default: [],
      },
    },
    accounts: {
      type: [accountSchema],
      default: [],
    },
    aiSummary: {
      type: String,
      default: '',
    },
    uploadedFileMetadata: {
      originalName: { type: String, default: null },
      storedName: { type: String, default: null },
      mimeType: { type: String, default: null },
      sizeBytes: { type: Number, default: null },
      uploadedAt: { type: Date, default: null },
    },
    userConsented: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

creditReportSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('CreditReport', creditReportSchema);
