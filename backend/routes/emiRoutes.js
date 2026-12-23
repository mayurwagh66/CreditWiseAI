const express = require('express');
const EMI = require('../models/EMI');
const { protect } = require('../middleware/authMiddleware');
const {
  getEmailStatus,
  sendReminderEmail,
  sendSummaryDigestEmail,
  runReminderSweep,
} = require('../services/reminderService');
const { validatePositive, validateDateString } = require('../utils/validators');

const router = express.Router();

// POST /api/emi
router.post('/', protect, async (req, res, next) => {
  try {
    const amtV = validatePositive(req.body.amount, 'Payment amount');
    const dateV = validateDateString(req.body.dueDate, 'Due date');
    if (!amtV.valid) return res.status(400).json({ success: false, message: amtV.error });
    if (!dateV.valid) return res.status(400).json({ success: false, message: dateV.error });
    if (!req.body.paymentName || !req.body.paymentName.trim()) {
      return res.status(400).json({ success: false, message: 'Payment name is required.' });
    }

    const due = dateV.value;
    const isPast = due.setHours(23, 59, 59, 999) < Date.now();

    const emi = await EMI.create({
      userId: req.user._id,
      paymentName: req.body.paymentName.trim(),
      category: req.body.category || 'credit_card',
      amount: amtV.value,
      dueDate: dateV.value,
      recurringDay: dateV.value.getDate(),
      isRecurring: req.body.isRecurring !== false,
      lender: req.body.lender?.trim() || '',
      status: isPast ? 'overdue' : 'pending',
      notes: req.body.notes?.trim() || '',
      reminderSettings: {
        emailEnabled: req.body.emailEnabled !== false,
        daysBefore: Math.min(14, Math.max(0, Number(req.body.daysBefore ?? 3))),
      },
    });

    return res.status(201).json({ success: true, emi });
  } catch (error) {
    return next(error);
  }
});

// GET /api/emi
router.get('/', protect, async (req, res, next) => {
  try {
    const emis = await EMI.find({ userId: req.user._id }).sort({ dueDate: 1 });
    const now = Date.now();

    // Update pending -> overdue label safely without ever auto-marking paid
    const formatted = emis.map((item) => {
      const obj = item.toObject();
      if (obj.status === 'pending' && new Date(obj.dueDate).getTime() < now - 86400000) {
        obj.status = 'overdue';
      }
      return obj;
    });

    const summary = {
      totalMonthlyObligation: formatted.reduce((s, e) => s + e.amount, 0),
      pendingCount: formatted.filter((e) => e.status === 'pending').length,
      overdueCount: formatted.filter((e) => e.status === 'overdue').length,
      paidCount: formatted.filter((e) => e.status === 'paid').length,
      paidAmount: formatted.filter((e) => e.status === 'paid').reduce((s, e) => s + e.amount, 0),
      pendingAmount: formatted.filter((e) => e.status !== 'paid').reduce((s, e) => s + e.amount, 0),
    };

    return res.json({ success: true, emis: formatted, summary });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/emi/:id/status (requires explicit user confirmation flag to mark paid)
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const { status, userConfirmed, note } = req.body;
    if (!['pending', 'paid', 'overdue'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status.' });
    }
    if (status === 'paid' && !userConfirmed) {
      return res.status(400).json({
        success: false,
        message: 'User confirmation is required before marking a payment as paid.',
      });
    }

    const emi = await EMI.findOne({ _id: req.params.id, userId: req.user._id });
    if (!emi) return res.status(404).json({ success: false, message: 'Payment record not found.' });

    emi.status = status;
    if (status === 'paid') {
      emi.paidAt = new Date();
      emi.paymentLogs.push({
        paidAt: new Date(),
        amount: emi.amount,
        note: note || 'Marked paid by user confirmation',
      });
    } else {
      emi.paidAt = null;
    }
    await emi.save();

    return res.json({ success: true, emi });
  } catch (error) {
    return next(error);
  }
});

// GET /api/emi/email-status
router.get('/email-status', protect, (req, res) => {
  res.json({
    success: true,
    emailStatus: getEmailStatus(),
    preferences: {
      emailRemindersEnabled: req.user.emailRemindersEnabled,
      monthlyReminderDaysBefore: req.user.monthlyReminderDaysBefore,
      email: req.user.email,
    },
  });
});

// POST /api/emi/send-summary-alert
router.post('/send-summary-alert', protect, async (req, res, next) => {
  try {
    const emis = await EMI.find({ userId: req.user._id }).sort({ dueDate: 1 }).lean();
    const result = await sendSummaryDigestEmail({
      to: req.user.email,
      userName: req.user.name,
      emis,
    });
    return res.json({
      success: true,
      mode: result.mode,
      previewUrl: result.previewUrl,
      message:
        result.mode === 'smtp'
          ? `Payment alert digest sent to ${req.user.email}!`
          : result.mode === 'ethereal_preview'
            ? 'Test digest email generated! Click "Preview Email" to view it.'
            : 'Digest alert logged in dev mode (SMTP not configured).',
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/emi/run-sweep-now
router.post('/run-sweep-now', protect, async (req, res, next) => {
  try {
    const summary = await runReminderSweep();
    return res.json({
      success: true,
      summary,
      message: `Checked ${summary.checked} payment(s), sent ${summary.emailsSent} alert email(s).`,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/emi/:id/send-test-reminder
router.post('/:id/send-test-reminder', protect, async (req, res, next) => {
  try {
    const emi = await EMI.findOne({ _id: req.params.id, userId: req.user._id });
    if (!emi) return res.status(404).json({ success: false, message: 'Payment record not found.' });
    const result = await sendReminderEmail({ to: req.user.email, userName: req.user.name, emi });
    emi.reminderSettings.lastReminderSentAt = new Date();
    await emi.save();
    return res.json({
      success: true,
      mode: result.mode,
      previewUrl: result.previewUrl,
      message:
        result.mode === 'smtp'
          ? `Reminder email sent to ${req.user.email}!`
          : result.mode === 'ethereal_preview'
            ? 'Test reminder email generated! Click "Preview Email" to inspect it.'
            : `Reminder logged in dev mode (SMTP not configured).`,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/emi/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const emi = await EMI.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!emi) return res.status(404).json({ success: false, message: 'Payment record not found.' });
    return res.json({ success: true, message: 'Payment reminder removed.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
