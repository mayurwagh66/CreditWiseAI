const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { buildGoalFromTemplate, getDefaultChallengeTasks } = require('../services/goalPlannerService');
const FinancialGoal = require('../models/FinancialGoal');
const Challenge = require('../models/Challenge');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  journeyType: user.journeyType,
  emailRemindersEnabled: user.emailRemindersEnabled,
  monthlyReminderDaysBefore: user.monthlyReminderDaysBefore,
  consentAcceptedAt: user.consentAcceptedAt,
  createdAt: user.createdAt,
});

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, journeyType } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await User.hashPassword(password);
    const validJourney = ['unset', 'existing', 'first_time'].includes(journeyType) ? journeyType : 'unset';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      journeyType: validJourney,
      consentAcceptedAt: new Date(),
      lastLoginAt: new Date(),
    });

    // Seed an initial 30-60-90 day challenge for the new user
    await Challenge.create({
      userId: user._id,
      tasks: getDefaultChallengeTasks(),
    });

    // Seed a starter goal if user picked first_time
    if (validJourney === 'first_time') {
      const starterGoal = buildGoalFromTemplate('first_credit_card');
      await FinancialGoal.create({ userId: user._id, ...starterGoal });
    }

    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user._id);
    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/auth/profile
router.get('/profile', protect, async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
});

// PATCH /api/auth/profile
router.patch('/profile', protect, async (req, res, next) => {
  try {
    const { name, journeyType, emailRemindersEnabled, monthlyReminderDaysBefore } = req.body;
    const updates = {};

    if (typeof name === 'string' && name.trim().length > 0) {
      updates.name = name.trim().slice(0, 100);
    }
    if (['unset', 'existing', 'first_time'].includes(journeyType)) {
      updates.journeyType = journeyType;
    }
    if (typeof emailRemindersEnabled === 'boolean') {
      updates.emailRemindersEnabled = emailRemindersEnabled;
    }
    if (monthlyReminderDaysBefore !== undefined) {
      const days = Math.min(14, Math.max(0, Math.round(Number(monthlyReminderDaysBefore) || 3)));
      updates.monthlyReminderDaysBefore = days;
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/forgot-password (prototype-safe token generation)
router.post('/forgot-password', authLimiter, async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide your email address.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Never leak account existence
      return res.json({
        success: true,
        message: 'If an account exists for that email, a password reset link has been prepared.',
      });
    }

    const rawToken = crypto.randomBytes(20).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    return res.json({
      success: true,
      message: 'Password reset token generated (SMTP optional in local dev).',
      ...(process.env.NODE_ENV === 'development' ? { devResetToken: rawToken } : {}),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', authLimiter, async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'A valid reset token and password (minimum 8 characters) are required.',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired.' });
    }

    user.passwordHash = await User.hashPassword(newPassword);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
