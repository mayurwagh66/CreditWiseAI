const express = require('express');
const fs = require('fs');
const path = require('path');
const CreditReport = require('../models/CreditReport');
const FinancialAssessment = require('../models/FinancialAssessment');
const Recommendation = require('../models/Recommendation');
const EMI = require('../models/EMI');
const Challenge = require('../models/Challenge');
const FinancialGoal = require('../models/FinancialGoal');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { uploadReport, uploadDir, isServerless } = require('../middleware/uploadMiddleware');
const { getDummyCreditReport, listDemoReportProfiles } = require('../services/dummyCreditAPI');
const {
  extractMetricsFromBuffer,
  extractMetricsFromPdf,
  analyzeCreditData,
} = require('../services/creditAnalysisService');
const { explainCreditReport } = require('../services/aiService');
const { sendHighUtilizationAlertEmail } = require('../services/reminderService');
const { calculateCashFlowBuffer, calculateFinancialHealthIndicator, calculateUtilization } = require('../utils/creditCalculations');
const { loadUserProgressContext, enrichGoalWithDynamicProgress } = require('../services/goalProgressEngine');
const { validateNonNegative, round2 } = require('../utils/validators');

const router = express.Router();

const saveRecommendations = async (userId, reportId, recs) => {
  await Recommendation.deleteMany({ userId, source: 'rule_engine' });
  if (!recs || recs.length === 0) return [];
  const docs = recs.map((r) => ({
    userId,
    reportId,
    category: r.category,
    title: r.title,
    issue: r.issue,
    suggestion: r.suggestion,
    priority: r.priority,
    source: r.source || 'rule_engine',
  }));
  return Recommendation.insertMany(docs);
};

// GET /api/credit/demo-profiles
router.get('/demo-profiles', protect, (req, res) => {
  res.json({ success: true, profiles: listDemoReportProfiles() });
});

// POST /api/credit/load-demo
router.post('/load-demo', protect, async (req, res, next) => {
  try {
    const { profileId = '101', userConsented } = req.body;
    if (!userConsented) {
      return res.status(400).json({
        success: false,
        message: 'Please confirm consent to load and analyze simulated demo credit data.',
      });
    }

    const demo = getDummyCreditReport(profileId);
    const analysis = analyzeCreditData({
      creditScore: demo.creditScore,
      creditLimit: demo.creditLimit,
      outstandingBalance: demo.outstandingBalance,
      missedPayments: demo.missedPayments,
      overdueAccounts: demo.overdueAccounts,
      recentEnquiries: demo.recentEnquiries,
      activeLoans: demo.activeLoans,
      monthlyIncome: 30000,
      monthlyEMI: demo.accounts.reduce((sum, a) => sum + (a.monthlyEMI || 0), 0),
    });

    const aiSummary = await explainCreditReport({
      analyzedMetrics: analysis,
      reportType: 'SIMULATED_DEMO',
    });

    const report = await CreditReport.create({
      userId: req.user._id,
      bureau: demo.bureau,
      reportType: 'SIMULATED_DEMO',
      creditScore: demo.creditScore,
      scoreChangeLastMonth: demo.scoreChangeLastMonth,
      scoreHistory: demo.scoreHistory,
      creditLimit: demo.creditLimit,
      outstandingBalance: demo.outstandingBalance,
      creditUtilization: analysis.creditUtilization,
      totalLoans: demo.totalLoans,
      activeLoans: demo.activeLoans,
      missedPayments: demo.missedPayments,
      overdueAccounts: demo.overdueAccounts,
      recentEnquiries: demo.recentEnquiries,
      paymentHistory: demo.paymentHistory,
      accounts: demo.accounts,
      aiSummary,
      userConsented: true,
    });

    await saveRecommendations(req.user._id, report._id, analysis.recommendations);
    await User.findByIdAndUpdate(req.user._id, { journeyType: 'existing' });

    // Non-blocking high utilization email alert when utilization > 50%
    if (req.user.emailRemindersEnabled && analysis.creditUtilization > 50 && demo.creditLimit > 0) {
      sendHighUtilizationAlertEmail({
        to: req.user.email,
        userName: req.user.name,
        utilization: analysis.creditUtilization,
        outstandingBalance: demo.outstandingBalance,
        creditLimit: demo.creditLimit,
      }).catch(() => {});
    }

    return res.status(201).json({ success: true, report, analysis });
  } catch (error) {
    return next(error);
  }
});

// POST /api/credit/upload
router.post('/upload', protect, uploadReport.single('report'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF credit report file.' });
    }
    const consented = req.body.userConsented === 'true' || req.body.userConsented === true;
    if (!consented) {
      if (req.file.path && fs.existsSync(req.file.path)) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        success: false,
        message: 'Consent is required before processing an uploaded credit report.',
      });
    }

    const extracted = req.file.buffer
      ? await extractMetricsFromBuffer(req.file.buffer)
      : await extractMetricsFromPdf(req.file.path);
    const creditLimit = req.body.creditLimit ? Number(req.body.creditLimit) : extracted.creditLimit || 0;
    const outstandingBalance = req.body.outstandingBalance
      ? Number(req.body.outstandingBalance)
      : extracted.outstandingBalance || 0;
    const creditScore = req.body.creditScore ? Number(req.body.creditScore) : extracted.creditScore;
    const recentEnquiries = Number(req.body.recentEnquiries ?? extracted.recentEnquiries ?? 0);
    const missedPayments = Number(req.body.missedPayments ?? extracted.missedPayments ?? 0);
    const activeLoans = Number(req.body.activeLoans ?? extracted.activeLoans ?? 0);
    const totalLoans = Number(extracted.totalLoans ?? activeLoans);
    const overdueAccounts = extracted.overdueAmount > 0 || missedPayments > 0 ? 1 : 0;

    const analysis = analyzeCreditData({
      creditScore,
      creditLimit,
      outstandingBalance,
      missedPayments,
      overdueAccounts,
      recentEnquiries,
      activeLoans,
    });

    const aiSummary = await explainCreditReport({
      analyzedMetrics: analysis,
      reportType: extracted.isSimulatedSample ? 'SIMULATED_DEMO' : 'UPLOADED_PDF',
    });

    const report = await CreditReport.create({
      userId: req.user._id,
      bureau: extracted.bureau,
      reportType: 'UPLOADED_PDF',
      creditScore: creditScore >= 300 && creditScore <= 900 ? creditScore : null,
      scoreChangeLastMonth: null,
      scoreHistory: [],
      creditLimit,
      outstandingBalance,
      creditUtilization: analysis.creditUtilization,
      totalLoans,
      activeLoans,
      missedPayments,
      overdueAccounts,
      recentEnquiries,
      paymentHistory: {
        onTimePercentage: missedPayments > 0 ? Math.max(0, 100 - missedPayments * 10) : 100,
        statusLabel: missedPayments > 0 ? `${missedPayments} Missed` : 'On Time',
        monthlyHistory: [],
      },
      accounts: extracted.accounts || [],
      aiSummary,
      uploadedFileMetadata: {
        originalName: req.file.originalname,
        storedName: req.file.filename || (isServerless ? 'memory-processed' : ''),
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        uploadedAt: new Date(),
      },
      userConsented: true,
    });

    await saveRecommendations(req.user._id, report._id, analysis.recommendations);
    await User.findByIdAndUpdate(req.user._id, { journeyType: 'existing' });

    // Non-blocking high utilization email alert when utilization > 50%
    if (req.user.emailRemindersEnabled && analysis.creditUtilization > 50 && creditLimit > 0) {
      sendHighUtilizationAlertEmail({
        to: req.user.email,
        userName: req.user.name,
        utilization: analysis.creditUtilization,
        outstandingBalance,
        creditLimit,
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      report,
      extracted,
      analysis,
    });
  } catch (error) {
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, () => {});
    }
    return next(error);
  }
});

// DELETE /api/credit/report/:id (securely removes report & uploaded PDF file)
router.delete('/report/:id', protect, async (req, res, next) => {
  try {
    const report = await CreditReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Credit report not found.' });
    }
    if (report.uploadedFileMetadata?.storedName && report.uploadedFileMetadata.storedName !== 'memory-processed') {
      const target = path.join(uploadDir, path.basename(report.uploadedFileMetadata.storedName));
      if (!isServerless && fs.existsSync(target)) fs.unlinkSync(target);
    }
    await report.deleteOne();
    return res.json({ success: true, message: 'Credit report deleted securely.' });
  } catch (error) {
    return next(error);
  }
});

// POST /api/credit/analyze (manual credit entry / re-analysis)
router.post('/analyze', protect, async (req, res, next) => {
  try {
    const limitV = validateNonNegative(req.body.creditLimit, 'Credit limit');
    const balV = validateNonNegative(req.body.outstandingBalance, 'Outstanding balance');
    const enqV = validateNonNegative(req.body.recentEnquiries, 'Recent enquiries', 50);
    const missV = validateNonNegative(req.body.missedPayments, 'Missed payments', 100);
    const loansV = validateNonNegative(req.body.activeLoans, 'Active loans', 50);
    const incV = validateNonNegative(req.body.monthlyIncome || 30000, 'Monthly income');
    const emiV = validateNonNegative(req.body.monthlyEMI || 0, 'Monthly EMI');

    for (const v of [limitV, balV, enqV, missV, loansV, incV, emiV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const rawScore = req.body.creditScore;
    let creditScore = null;
    if (rawScore !== '' && rawScore !== null && rawScore !== undefined) {
      const s = Number(rawScore);
      if (!Number.isFinite(s) || s < 300 || s > 900) {
        return res.status(400).json({
          success: false,
          message: 'Credit score must be between 300 and 900, or left blank if unknown.',
        });
      }
      creditScore = Math.round(s);
    }

    const analysis = analyzeCreditData({
      creditScore,
      creditLimit: limitV.value,
      outstandingBalance: balV.value,
      missedPayments: missV.value,
      overdueAccounts: missV.value > 0 ? 1 : 0,
      recentEnquiries: enqV.value,
      activeLoans: loansV.value,
      monthlyIncome: incV.value,
      monthlyEMI: emiV.value,
    });

    const aiSummary = await explainCreditReport({
      analyzedMetrics: analysis,
      reportType: 'MANUAL_ENTRY',
    });

    const report = await CreditReport.create({
      userId: req.user._id,
      bureau: 'User Provided Summary',
      reportType: 'MANUAL_ENTRY',
      creditScore,
      creditLimit: limitV.value,
      outstandingBalance: balV.value,
      creditUtilization: analysis.creditUtilization,
      totalLoans: loansV.value,
      activeLoans: loansV.value,
      missedPayments: missV.value,
      overdueAccounts: missV.value > 0 ? 1 : 0,
      recentEnquiries: enqV.value,
      paymentHistory: {
        onTimePercentage: missV.value > 0 ? Math.max(0, 100 - missV.value * 10) : 100,
        statusLabel: analysis.paymentHistoryStatus,
        monthlyHistory: [],
      },
      aiSummary,
      userConsented: true,
    });

    await saveRecommendations(req.user._id, report._id, analysis.recommendations);
    return res.status(201).json({ success: true, report, analysis });
  } catch (error) {
    return next(error);
  }
});

// POST /api/credit/assessment (First-Time Credit User OR general financial assessment)
router.post('/assessment', protect, async (req, res, next) => {
  try {
    const incV = validateNonNegative(req.body.monthlyIncome, 'Monthly income');
    const expV = validateNonNegative(req.body.monthlyExpenses, 'Monthly expenses');
    const emiV = validateNonNegative(req.body.existingEMI || 0, 'Existing EMI');
    const savV = validateNonNegative(req.body.savings || 0, 'Savings');
    const limV = validateNonNegative(req.body.creditLimit || 0, 'Credit limit');
    const balV = validateNonNegative(req.body.outstandingBalance || 0, 'Outstanding balance');
    const missV = validateNonNegative(req.body.selfReportedMissedPayments || 0, 'Missed payments', 100);

    for (const v of [incV, expV, emiV, savV, limV, balV, missV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const monthlyBuffer = calculateCashFlowBuffer({
      monthlyIncome: incV.value,
      existingEMI: emiV.value,
      essentialExpenses: expV.value,
    });

    const monthlyObligations = emiV.value + expV.value;
    const emergencyMonthsCovered =
      monthlyObligations > 0 ? round2(savV.value / monthlyObligations) : 0;
    const emiToIncomeRatio = incV.value > 0 ? round2((emiV.value / incV.value) * 100) : 0;
    const savingsRate = incV.value > 0 ? round2((Math.max(0, monthlyBuffer) / incV.value) * 100) : 0;

    // Deterministic readiness score (0-100) — clearly NOT a bureau credit score
    let readinessScore = 50;
    const insights = [];

    if (monthlyBuffer > 0 && savingsRate >= 20) {
      readinessScore += 20;
      insights.push(`Strong monthly surplus: you retain roughly ₹${monthlyBuffer.toLocaleString('en-IN')} (${savingsRate}%) after EMIs and expenses.`);
    } else if (monthlyBuffer > 0) {
      readinessScore += 10;
      insights.push(`Positive monthly surplus of ₹${monthlyBuffer.toLocaleString('en-IN')}. Aim to grow savings toward 20% of income.`);
    } else {
      readinessScore -= 20;
      insights.push(`Estimated monthly cash-flow shortfall of ₹${Math.abs(monthlyBuffer).toLocaleString('en-IN')}. Stabilize cash flow before taking credit.`);
    }

    if (emergencyMonthsCovered >= 3) {
      readinessScore += 15;
      insights.push(`Emergency buffer covers approximately ${emergencyMonthsCovered} months of core expenses.`);
    } else {
      insights.push(`Emergency buffer currently covers ${emergencyMonthsCovered} months. Aim for 3–6 months before adding new credit.`);
    }

    if (emiToIncomeRatio <= 30) {
      readinessScore += 15;
      insights.push(`Existing EMI ratio (${emiToIncomeRatio}%) is within a comfortable range.`);
    } else if (emiToIncomeRatio <= 40) {
      readinessScore += 5;
      insights.push(`Existing EMI ratio (${emiToIncomeRatio}%) is manageable but worth watching.`);
    } else {
      readinessScore -= 15;
      insights.push(`Existing EMI ratio (${emiToIncomeRatio}%) exceeds the 40% comfort threshold.`);
    }

    if (missV.value > 0) {
      readinessScore -= 15;
      insights.push('Prioritize timely payments before applying for any new credit product.');
    }

    readinessScore = Math.max(10, Math.min(100, Math.round(readinessScore)));
    const readinessLabel =
      readinessScore >= 75 ? 'Ready to Start Responsibly' : readinessScore >= 50 ? 'Building Readiness' : 'Strengthen Basics First';

    const assessment = await FinancialAssessment.create({
      userId: req.user._id,
      monthlyIncome: incV.value,
      monthlyExpenses: expV.value,
      existingEMI: emiV.value,
      savings: savV.value,
      creditLimit: limV.value,
      outstandingBalance: balV.value,
      selfReportedMissedPayments: missV.value,
      hasCreditHistory: Boolean(req.body.hasCreditHistory),
      employmentType: req.body.employmentType || 'salaried',
      readinessScore,
      readinessLabel,
      monthlyBuffer,
      emergencyMonthsCovered,
      emiToIncomeRatio,
      savingsRate,
      insights,
    });

    if (!req.body.hasCreditHistory) {
      await User.findByIdAndUpdate(req.user._id, { journeyType: 'first_time' });
    }

    return res.status(201).json({ success: true, assessment });
  } catch (error) {
    return next(error);
  }
});

// GET /api/credit/reports
router.get('/reports', protect, async (req, res, next) => {
  try {
    const reports = await CreditReport.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10);
    return res.json({ success: true, reports });
  } catch (error) {
    return next(error);
  }
});

// GET /api/credit/report/:id
router.get('/report/:id', protect, async (req, res, next) => {
  try {
    const report = await CreditReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Credit report not found.' });
    }
    return res.json({ success: true, report });
  } catch (error) {
    return next(error);
  }
});

// GET /api/credit/dashboard
router.get('/dashboard', protect, async (req, res, next) => {
  try {
    const [latestReport, latestAssessment, recommendations, emis, challenge, goals] = await Promise.all([
      CreditReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      FinancialAssessment.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      Recommendation.find({ userId: req.user._id, isResolved: false }).sort({ createdAt: -1 }).limit(6),
      EMI.find({ userId: req.user._id }).sort({ dueDate: 1 }),
      Challenge.findOne({ userId: req.user._id }),
      FinancialGoal.find({ userId: req.user._id }).sort({ createdAt: -1 }),
    ]);

    const monthlyEMITotal = emis
      .filter((e) => e.status !== 'closed')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const upcomingEmis = emis
      .filter((e) => e.status === 'pending' || e.status === 'overdue')
      .slice(0, 5);

    const hasReport = Boolean(latestReport);
    const utilization = hasReport
      ? latestReport.creditUtilization
      : latestAssessment && latestAssessment.creditLimit > 0
        ? calculateUtilization(latestAssessment.outstandingBalance, latestAssessment.creditLimit)
        : 0;

    const monthlyIncome = latestAssessment?.monthlyIncome || 30000;
    const trackedEMI =
      monthlyEMITotal > 0
        ? monthlyEMITotal
        : latestReport?.accounts?.reduce((s, a) => s + (a.monthlyEMI || 0), 0) || latestAssessment?.existingEMI || 0;
    const emiRatio = monthlyIncome > 0 ? round2((trackedEMI / monthlyIncome) * 100) : 0;

    const healthIndicator = calculateFinancialHealthIndicator({
      utilization,
      emiToIncomeRatio: emiRatio,
      missedPayments: latestReport?.missedPayments ?? latestAssessment?.selfReportedMissedPayments ?? 0,
      recentEnquiries: latestReport?.recentEnquiries ?? 0,
      hasEmergencyBuffer: latestAssessment ? latestAssessment.emergencyMonthsCovered >= 2 : true,
      hasCreditReport: hasReport,
    });

    // For first-time users with no report, surface readiness score honestly
    const displayHealth =
      !hasReport && latestAssessment
        ? {
            score: latestAssessment.readinessScore,
            label: latestAssessment.readinessLabel,
            summary: 'Based on your financial readiness assessment (no bureau credit history yet).',
          }
        : healthIndicator;

    return res.json({
      success: true,
      data: {
        user: {
          name: req.user.name,
          journeyType: req.user.journeyType,
        },
        hasReport,
        report: latestReport,
        assessment: latestAssessment,
        financialHealth: displayHealth,
        kpis: {
          creditScore: latestReport?.creditScore ?? null,
          scoreChangeLastMonth: latestReport?.scoreChangeLastMonth ?? null,
          reportType: latestReport?.reportType ?? null,
          creditUtilization: utilization,
          outstandingBalance: latestReport?.outstandingBalance ?? latestAssessment?.outstandingBalance ?? 0,
          creditLimit: latestReport?.creditLimit ?? latestAssessment?.creditLimit ?? 0,
          activeLoans: latestReport?.activeLoans ?? 0,
          monthlyEMI: round2(trackedEMI),
          paymentHistoryLabel: latestReport?.paymentHistory?.statusLabel ?? (latestAssessment ? 'Self-Reported' : 'No Data'),
          recentEnquiries: latestReport?.recentEnquiries ?? 0,
          emiToIncomeRatio: emiRatio,
        },
        recommendations,
        upcomingEmis,
        overdueCount: emis.filter((e) => e.status === 'overdue').length,
        challenge,
        activeGoal: goals[0]
          ? enrichGoalWithDynamicProgress(goals[0], await loadUserProgressContext(req.user._id))
          : null,
        goalsCount: goals.length,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
