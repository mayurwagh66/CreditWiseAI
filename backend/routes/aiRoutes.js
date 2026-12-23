const express = require('express');
const ChatHistory = require('../models/ChatHistory');
const CreditReport = require('../models/CreditReport');
const FinancialAssessment = require('../models/FinancialAssessment');
const EMI = require('../models/EMI');
const { protect } = require('../middleware/authMiddleware');
const { askCoach } = require('../services/aiService');

const router = express.Router();

// POST /api/ai/chat
router.post('/chat', protect, async (req, res, next) => {
  try {
    const { message, shareFinancialContext = true } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a question.' });
    }
    const cleanQuestion = message.trim().slice(0, 1200);

    let userContext = {
      contextShared: false,
      note: 'User chose not to share their personal profile figures for this message. Do NOT say they have no credit history; invite them to enable the "Profile context" checkbox if they want personalized numbers.',
    };
    if (shareFinancialContext) {
      const [report, assessment, emis] = await Promise.all([
        CreditReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
        FinancialAssessment.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
        EMI.find({ userId: req.user._id, status: { $ne: 'closed' } }).lean(),
      ]);
      const trackedEMI = emis.reduce((s, e) => s + (e.amount || 0), 0);

      userContext = {
        contextShared: true,
        journeyType: req.user.journeyType,
        hasReport: Boolean(report),
        bureau: report?.bureau ?? null,
        reportType: report?.reportType ?? null,
        creditScore: report?.creditScore ?? null,
        creditLimit: report?.creditLimit ?? assessment?.creditLimit ?? 0,
        outstandingBalance: report?.outstandingBalance ?? assessment?.outstandingBalance ?? 0,
        creditUtilization: report?.creditUtilization ?? null,
        activeLoans: report?.activeLoans ?? 0,
        missedPayments: report?.missedPayments ?? assessment?.selfReportedMissedPayments ?? 0,
        overdueAccounts: report?.overdueAccounts ?? 0,
        recentEnquiries: report?.recentEnquiries ?? 0,
        monthlyIncome: assessment?.monthlyIncome ?? null,
        monthlyEMI: trackedEMI || assessment?.existingEMI || 0,
      };
    }

    const { answer, source } = await askCoach({ question: cleanQuestion, userContext });

    let history = await ChatHistory.findOne({ userId: req.user._id });
    if (!history) {
      history = await ChatHistory.create({ userId: req.user._id, messages: [] });
    }
    history.messages.push({ role: 'user', content: cleanQuestion, source: 'gemini' });
    history.messages.push({ role: 'assistant', content: answer, source });
    if (history.messages.length > 80) {
      history.messages = history.messages.slice(-80);
    }
    await history.save();

    return res.json({
      success: true,
      reply: answer,
      source,
      messages: history.messages,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/ai/history
router.get('/history', protect, async (req, res, next) => {
  try {
    const history = await ChatHistory.findOne({ userId: req.user._id });
    return res.json({
      success: true,
      messages: history ? history.messages : [],
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/ai/history
router.delete('/history', protect, async (req, res, next) => {
  try {
    await ChatHistory.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { messages: [] } },
      { upsert: true }
    );
    return res.json({ success: true, message: 'Chat history cleared.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
