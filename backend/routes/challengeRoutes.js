const express = require('express');
const Challenge = require('../models/Challenge');
const CreditReport = require('../models/CreditReport');
const FinancialAssessment = require('../models/FinancialAssessment');
const EMI = require('../models/EMI');
const ScenarioSimulation = require('../models/ScenarioSimulation');
const { protect } = require('../middleware/authMiddleware');
const { getDefaultChallengeTasks } = require('../services/goalPlannerService');

const router = express.Router();

const clampPct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

const buildDynamicProgram = async (userId, challengeDoc) => {
  const [reports, assessment, emis, sims] = await Promise.all([
    CreditReport.find({ userId }).sort({ createdAt: -1 }).limit(2).lean(),
    FinancialAssessment.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    EMI.find({ userId }).lean(),
    ScenarioSimulation.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  const latest = reports[0] || null;
  const previous = reports[1] || null;
  const hasReport = Boolean(latest);

  const util = Number(latest?.creditUtilization ?? 0);
  const prevUtil = previous ? Number(previous.creditUtilization ?? util) : null;
  const score = latest?.creditScore ?? null;
  const prevScore = previous?.creditScore ?? null;
  const scoreDelta = score !== null && prevScore !== null ? score - prevScore : null;

  const onTimePct = latest?.paymentHistory?.onTimePercentage ?? (latest ? (latest.missedPayments > 0 ? Math.max(0, 100 - latest.missedPayments * 10) : 100) : null);
  const enquiries = Number(latest?.recentEnquiries ?? 0);
  const totalDebt = Number(latest?.outstandingBalance ?? assessment?.outstandingBalance ?? 0);
  const missed = Number(latest?.missedPayments ?? 0);
  const overdueEmis = emis.filter((e) => e.status === 'overdue' || (e.status === 'pending' && new Date(e.dueDate).getTime() < Date.now() - 86400000)).length;
  const paidEmis = emis.filter((e) => e.status === 'paid').length;

  const simTypes = new Set(sims.map((s) => s.scenarioType));
  const hasRiskSim = [
    'income_decrease',
    'medical_expense',
    'household_emergency',
    'new_loan',
    'temporary_income_loss',
    'expense_increase',
  ].some((t) => simTypes.has(t));
  const hasRepaymentSim = simTypes.has('minimum_due_trap');
  const latestReadiness = sims.find((s) => s.scenarioType === 'loan_readiness') || null;
  const readinessVerdict = latestReadiness?.calculatedResults?.verdict || null;

  const utilBelow50Pct = !hasReport ? 0 : util <= 50 ? 100 : clampPct(((100 - util) / 50) * 100);
  const utilBelow30Pct = !hasReport ? 0 : util <= 30 ? 100 : clampPct(((100 - util) / 70) * 100);

  const phases = {
    '30_days': {
      key: '30_days',
      label: '30 Days',
      subtitle: 'Audit & Organize',
      dayRange: 'Day 1 – Day 30',
      actions: [
        {
          id: 'p1-report',
          title: 'Review latest credit report',
          subtitle: hasReport
            ? `Analyzed ${latest.bureau} (${score ?? 'No Score'})`
            : 'Check accounts, balances and any errors.',
          pct: hasReport ? 100 : 0,
          status: hasReport ? 'completed' : 'pending',
          actionLabel: hasReport ? 'Completed' : 'Upload Report',
          actionTo: '/analyzer',
          icon: 'report',
        },
        {
          id: 'p1-util50',
          title: 'Reduce credit card utilization',
          subtitle: hasReport
            ? util <= 50
              ? `Below 50% benchmark (Current: ${Number.isInteger(util) ? util : util.toFixed(1)}%)`
              : `Bring it below 50% (Current: ${Number.isInteger(util) ? util : util.toFixed(1)}%)`
            : 'Analyze your card limit to track utilization.',
          pct: utilBelow50Pct,
          status: utilBelow50Pct === 100 ? 'completed' : utilBelow50Pct > 0 ? 'in_progress' : 'pending',
          actionLabel: utilBelow50Pct === 100 ? 'Completed' : 'Simulate',
          actionTo: '/simulator',
          icon: 'card',
        },
        {
          id: 'p1-emi',
          title: 'Set up EMI & bill reminders',
          subtitle:
            emis.length > 0
              ? `${emis.length} payment(s) tracked • ${overdueEmis} overdue`
              : 'Avoid any future late payments.',
          pct: emis.length > 0 && overdueEmis === 0 ? 100 : overdueEmis > 0 ? 45 : 0,
          status: emis.length > 0 && overdueEmis === 0 ? 'completed' : overdueEmis > 0 ? 'action_needed' : 'pending',
          actionLabel: emis.length > 0 && overdueEmis === 0 ? 'Completed' : 'Set Reminder',
          actionTo: '/emi-reminders',
          icon: 'bell',
        },
        {
          id: 'p1-pressure',
          title: 'Check cash-flow & pressure points',
          subtitle: assessment
            ? `Buffer assessed (${assessment.emergencyMonthsCovered.toFixed(1)} mo emergency savings)`
            : 'Review income, expenses and debt obligations.',
          pct: assessment ? 100 : 0,
          status: assessment ? 'completed' : 'pending',
          actionLabel: assessment ? 'Completed' : 'Start',
          actionTo: '/first-credit-path',
          icon: 'layers',
        },
      ],
    },
    '60_days': {
      key: '60_days',
      label: '60 Days',
      subtitle: 'Reduce & Build',
      dayRange: 'Day 31 – Day 60',
      actions: [
        {
          id: 'p2-util30',
          title: 'Lower utilization below 30%',
          subtitle: hasReport
            ? `Current utilization: ${Number.isInteger(util) ? util : util.toFixed(1)}% (Target: ≤ 30%)`
            : 'Upload a report to monitor progress.',
          pct: utilBelow30Pct,
          status: utilBelow30Pct === 100 ? 'completed' : utilBelow30Pct > 0 ? 'in_progress' : 'pending',
          actionLabel: utilBelow30Pct === 100 ? 'Completed' : 'Simulate Paydown',
          actionTo: '/simulator',
          icon: 'card',
        },
        {
          id: 'p2-trap',
          title: 'Check Minimum Due Trap cost',
          subtitle: hasRepaymentSim
            ? 'Repayment schedule calculated & compared.'
            : 'Compare minimum due vs fixed monthly payment.',
          pct: hasRepaymentSim ? 100 : 0,
          status: hasRepaymentSim ? 'completed' : 'pending',
          actionLabel: hasRepaymentSim ? 'Completed' : 'Calculate',
          actionTo: '/minimum-due',
          icon: 'report',
        },
        {
          id: 'p2-enq',
          title: 'Keep new credit enquiries low',
          subtitle: hasReport
            ? `${enquiries} recent enquiry${enquiries === 1 ? '' : 'ies'} (Target: ≤ 1)`
            : 'Pause unnecessary loan/card applications.',
          pct: !hasReport ? 0 : enquiries <= 1 ? 100 : enquiries === 2 ? 65 : 35,
          status: !hasReport ? 'pending' : enquiries <= 1 ? 'completed' : enquiries === 2 ? 'in_progress' : 'action_needed',
          actionLabel: hasReport && enquiries <= 1 ? 'Completed' : 'Review',
          actionTo: '/apply-or-wait',
          icon: 'layers',
        },
        {
          id: 'p2-paid',
          title: 'Confirm on-time payment streak',
          subtitle:
            paidEmis > 0 && overdueEmis === 0
              ? `${paidEmis} payment(s) confirmed paid on time.`
              : overdueEmis > 0
                ? `${overdueEmis} overdue item(s) need attention.`
                : 'Mark completed EMIs paid after payment.',
          pct: paidEmis > 0 && overdueEmis === 0 ? 100 : overdueEmis > 0 ? 35 : emis.length > 0 ? 50 : 0,
          status: paidEmis > 0 && overdueEmis === 0 ? 'completed' : overdueEmis > 0 ? 'action_needed' : 'pending',
          actionLabel: paidEmis > 0 && overdueEmis === 0 ? 'Completed' : 'Update EMIs',
          actionTo: '/emi-reminders',
          icon: 'bell',
        },
      ],
    },
    '90_days': {
      key: '90_days',
      label: '90 Days',
      subtitle: 'Sustain & Reassess',
      dayRange: 'Day 61 – Day 90',
      actions: [
        {
          id: 'p3-risk',
          title: 'Run life-event stress simulation',
          subtitle: hasRiskSim
            ? 'Emergency & income shock scenario verified.'
            : 'Test how unexpected costs impact your EMIs.',
          pct: hasRiskSim ? 100 : 0,
          status: hasRiskSim ? 'completed' : 'pending',
          actionLabel: hasRiskSim ? 'Completed' : 'Run Test',
          actionTo: '/risk-warning',
          icon: 'layers',
        },
        {
          id: 'p3-readiness',
          title: 'Re-check Apply or Wait? readiness',
          subtitle: latestReadiness
            ? `Latest verdict: ${readinessVerdict}`
            : 'Evaluate readiness before any new application.',
          pct: !latestReadiness ? 0 : readinessVerdict === 'APPLY' ? 100 : readinessVerdict === 'FIX FIRST' ? 65 : 35,
          status: !latestReadiness ? 'pending' : readinessVerdict === 'APPLY' ? 'completed' : readinessVerdict === 'FIX FIRST' ? 'in_progress' : 'action_needed',
          actionLabel: readinessVerdict === 'APPLY' ? 'Completed' : 'Check Now',
          actionTo: '/apply-or-wait',
          icon: 'report',
        },
        {
          id: 'p3-goal',
          title: 'Keep overdue count at zero',
          subtitle:
            missed === 0 && overdueEmis === 0
              ? 'Clean repayment record with 0 overdue items.'
              : `${missed + overdueEmis} overdue/missed indicator(s) reported.`,
          pct: hasReport && missed === 0 && overdueEmis === 0 ? 100 : missed + overdueEmis > 0 ? 30 : 0,
          status: hasReport && missed === 0 && overdueEmis === 0 ? 'completed' : missed + overdueEmis > 0 ? 'action_needed' : 'pending',
          actionLabel: hasReport && missed === 0 && overdueEmis === 0 ? 'Completed' : 'Resolve',
          actionTo: '/emi-reminders',
          icon: 'bell',
        },
        {
          id: 'p3-score',
          title: 'Track progress toward 750+ goal',
          subtitle:
            score !== null
              ? `Current score: ${score} / 900 (Illustrative target: 750)`
              : 'No established credit score yet.',
          pct: score === null ? 0 : score >= 750 ? 100 : clampPct(((score - 300) / 450) * 100),
          status: score !== null && score >= 750 ? 'completed' : score !== null ? 'in_progress' : 'pending',
          actionLabel: score !== null && score >= 750 ? 'Completed' : 'Analyze',
          actionTo: '/analyzer',
          icon: 'card',
        },
      ],
    },
  };

  const allActions = [
    ...phases['30_days'].actions,
    ...phases['60_days'].actions,
    ...phases['90_days'].actions,
  ];
  const overallProgress = clampPct(
    allActions.reduce((sum, a) => sum + a.pct, 0) / allActions.length
  );

  // Sync progress back cleanly
  await Challenge.updateOne({ _id: challengeDoc._id }, { $set: { progress: overallProgress } });

  // Grounded AI Recommendation text (never guarantees score increases)
  let recommendation =
    'Upload a credit report PDF or run a readiness assessment so I can generate a tailored 90-day focus tip.';
  if (hasReport) {
    if (missed > 0 || overdueEmis > 0) {
      recommendation =
        'Prioritize clearing overdue or missed payments first and enable EMI reminders. Consistent on-time payments are the strongest long-term habit.';
    } else if (util > 30) {
      const targetBal = Math.round(latest.creditLimit * 0.3);
      recommendation = `Focus on reducing your credit card utilization from ${util}% below 30% (target balance ≤ ₹${targetBal.toLocaleString('en-IN')}) while paying all bills on time.`;
    } else if (enquiries >= 3) {
      recommendation = `Your utilization (${util}%) looks healthy! Pause new loan or credit card applications for a few months to let your ${enquiries} recent enquiries age.`;
    } else {
      recommendation = `Great momentum! Your utilization (${util}%) is under 30% with 0 missed payments. Keep paying in full on time and avoid unnecessary enquiries.`;
    }
  }

  // Illustrative target path (clearly labeled as illustrative, never a guaranteed score change)
  const targetScore = 750;
  const startScore = score ?? null;
  const scoreProjection =
    startScore !== null
      ? [
          { label: 'Today', score: startScore },
          {
            label: '30 Days',
            score: startScore >= targetScore ? startScore : Math.min(targetScore, Math.round(startScore + (targetScore - startScore) * 0.4)),
          },
          {
            label: '60 Days',
            score: startScore >= targetScore ? startScore : Math.min(targetScore, Math.round(startScore + (targetScore - startScore) * 0.75)),
          },
          {
            label: '90 Days',
            score: Math.max(startScore, targetScore),
          },
        ]
      : [];

  return {
    startedAt: challengeDoc.startedAt || challengeDoc.createdAt,
    overallProgress,
    targetScore,
    kpis: {
      creditScore: score,
      scoreDelta,
      updatedAt: latest?.createdAt || null,
      creditUtilization: util,
      previousUtilization: prevUtil !== null && prevUtil !== util ? prevUtil : null,
      utilizationStatus:
        !hasReport
          ? 'No Data'
          : prevUtil !== null && util < prevUtil
            ? 'Improving'
            : util <= 30
              ? 'Healthy'
              : util <= 50
                ? 'Moderate'
                : 'High',
      onTimePaymentsPct: onTimePct,
      enquiries,
      totalDebt,
      hasReport,
      reportType: latest?.reportType || null,
    },
    phases,
    recommendation,
    scoreProjection,
  };
};

// GET /api/challenges
router.get('/', protect, async (req, res, next) => {
  try {
    let challenge = await Challenge.findOne({ userId: req.user._id });
    if (!challenge) {
      challenge = await Challenge.create({
        userId: req.user._id,
        tasks: getDefaultChallengeTasks(),
      });
    }
    const program = await buildDynamicProgram(req.user._id, challenge);
    return res.json({ success: true, challenge, program });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/challenges/:id/progress (retained for Dashboard quick task sync)
router.patch('/:id/progress', protect, async (req, res, next) => {
  try {
    const { taskId, completed } = req.body;
    const challenge = await Challenge.findOne({ _id: req.params.id, userId: req.user._id });
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    let found = false;
    const completedIds = [];
    const earnedBadges = [];

    challenge.tasks.forEach((t) => {
      if (t.taskId === taskId) {
        t.completed = Boolean(completed);
        t.completedAt = t.completed ? new Date() : null;
        found = true;
      }
      if (t.completed) {
        completedIds.push(t.taskId);
        if (t.badge) earnedBadges.push(t.badge);
      }
    });

    if (!found) {
      return res.status(404).json({ success: false, message: 'Task not found in challenge.' });
    }

    challenge.completedTasks = completedIds;
    challenge.earnedBadges = Array.from(new Set(earnedBadges));
    challenge.progress =
      challenge.tasks.length > 0 ? Math.round((completedIds.length / challenge.tasks.length) * 100) : 0;

    await challenge.save();
    return res.json({ success: true, challenge });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
