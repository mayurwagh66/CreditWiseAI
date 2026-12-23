const CreditReport = require('../models/CreditReport');
const FinancialAssessment = require('../models/FinancialAssessment');
const EMI = require('../models/EMI');
const ScenarioSimulation = require('../models/ScenarioSimulation');

const clampPct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

/**
 * Loads the user's real persisted financial snapshot once per request.
 */
const loadUserProgressContext = async (userId) => {
  const [latestReport, latestAssessment, emis, simulations] = await Promise.all([
    CreditReport.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    FinancialAssessment.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    EMI.find({ userId }).lean(),
    ScenarioSimulation.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  const simByType = {};
  simulations.forEach((s) => {
    if (!simByType[s.scenarioType]) {
      simByType[s.scenarioType] = s;
    }
  });

  const overdueEmis = emis.filter((e) => {
    if (e.status === 'paid') return false;
    return e.status === 'overdue' || new Date(e.dueDate).getTime() < Date.now() - 86400000;
  }).length;
  const paidEmis = emis.filter((e) => e.status === 'paid').length;
  const pendingItems = emis.filter(
    (e) => e.status === 'pending' && new Date(e.dueDate).getTime() >= Date.now() - 86400000
  );
  const pendingEmis = pendingItems.length;
  const pendingAmount = pendingItems.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  return {
    latestReport,
    latestAssessment,
    emis,
    totalEmis: emis.length,
    overdueEmis,
    paidEmis,
    pendingEmis,
    pendingAmount,
    simByType,
  };
};

const evaluateCheck = (checkId, ctx, goalMeta = {}) => {
  const {
    latestReport,
    latestAssessment,
    totalEmis,
    overdueEmis,
    paidEmis,
    pendingEmis,
    pendingAmount,
    simByType,
  } = ctx;
  const hasReport = Boolean(latestReport);
  const util = Number(latestReport?.creditUtilization ?? 0);
  const enq = Number(latestReport?.recentEnquiries ?? 0);
  const missed = Number(latestReport?.missedPayments ?? 0);
  const overdueAcc = Number(latestReport?.overdueAccounts ?? 0);
  const score = latestReport?.creditScore ?? null;
  const targetScore = Number(goalMeta.targetScore) || 750;
  const emergencyMonths = Number(latestAssessment?.emergencyMonthsCovered ?? 0);

  switch (checkId) {
    case 'audit_report':
      return {
        id: checkId,
        label: 'Credit Report Analyzed',
        pct: hasReport ? 100 : 0,
        status: hasReport ? 'completed' : 'action_needed',
        currentText: hasReport
          ? `${latestReport.bureau} (${latestReport.creditScore ?? 'No Score'})`
          : 'No report uploaded yet',
        targetText: 'Analyzed credit report',
        actionLabel: hasReport ? 'View Report' : 'Upload Report',
        actionTo: '/analyzer',
      };

    case 'clear_overdue': {
      const totalOverdue = missed + overdueAcc + overdueEmis;
      if (!hasReport && totalEmis === 0) {
        return {
          id: checkId,
          label: 'Zero Overdue Payments',
          pct: 0,
          status: 'pending',
          currentText: 'Awaiting report or EMI data',
          targetText: '0 overdue items',
          actionLabel: 'Add Report',
          actionTo: '/analyzer',
        };
      }
      const isClean = totalOverdue === 0;
      const upcomingNote =
        pendingEmis > 0
          ? ` • ${pendingEmis} upcoming due (₹${pendingAmount.toLocaleString('en-IN')})`
          : '';
      return {
        id: checkId,
        label: 'Zero Overdue Payments',
        pct: isClean ? 100 : Math.max(15, 70 - totalOverdue * 20),
        status: isClean ? 'completed' : 'action_needed',
        currentText: isClean
          ? `0 overdue / missed payments${upcomingNote}`
          : `${totalOverdue} overdue/missed indicator(s)${upcomingNote}`,
        targetText: '0 overdue payments',
        actionLabel: isClean ? 'View EMIs' : 'Resolve Overdues',
        actionTo: '/emi-reminders',
      };
    }

    case 'utilization_target': {
      if (!hasReport || !(latestReport.creditLimit > 0)) {
        return {
          id: checkId,
          label: 'Credit Utilization ≤ 30%',
          pct: 0,
          status: 'pending',
          currentText: 'No credit limit data yet',
          targetText: '≤ 30% utilization',
          actionLabel: 'Analyze Card Limit',
          actionTo: '/analyzer',
        };
      }
      const pct = util <= 30 ? 100 : clampPct(((100 - util) / 70) * 100);
      return {
        id: checkId,
        label: 'Credit Utilization ≤ 30%',
        pct,
        status: util <= 30 ? 'completed' : util <= 50 ? 'in_progress' : 'action_needed',
        currentText: `${Number.isInteger(util) ? util : util.toFixed(1)}% currently used`,
        targetText: `≤ 30% (₹${Math.round(latestReport.creditLimit * 0.3).toLocaleString('en-IN')})`,
        actionLabel: 'Simulate Paydown',
        actionTo: '/simulator',
      };
    }

    case 'emi_tracking': {
      if (totalEmis === 0) {
        return {
          id: checkId,
          label: 'EMI & Card Reminders Active',
          pct: 0,
          status: 'pending',
          currentText: '0 reminders tracked',
          targetText: 'Track & confirm payments',
          actionLabel: 'Add Reminders',
          actionTo: '/emi-reminders',
        };
      }
      if (overdueEmis > 0) {
        return {
          id: checkId,
          label: 'On-Time Payment Discipline',
          pct: 40,
          status: 'action_needed',
          currentText: `${overdueEmis} overdue out of ${totalEmis} tracked`,
          targetText: 'All payments on time',
          actionLabel: 'Update Payments',
          actionTo: '/emi-reminders',
        };
      }
      const pct = paidEmis > 0 ? 100 : 65;
      const dueNote =
        pendingEmis > 0
          ? `, ${pendingEmis} upcoming due (₹${pendingAmount.toLocaleString('en-IN')})`
          : '';
      return {
        id: checkId,
        label: 'On-Time Payment Discipline',
        pct,
        status: pct === 100 ? 'completed' : 'in_progress',
        currentText:
          paidEmis > 0
            ? `${paidEmis} confirmed paid, 0 overdue${dueNote}`
            : `${totalEmis} upcoming tracked, 0 overdue${dueNote}`,
        targetText: 'Confirmed on-time streak',
        actionLabel: 'Manage EMIs',
        actionTo: '/emi-reminders',
      };
    }

    case 'enquiries_check': {
      if (!hasReport) {
        return {
          id: checkId,
          label: 'Low Recent Enquiries (≤ 1)',
          pct: 0,
          status: 'pending',
          currentText: 'No report data yet',
          targetText: '0–1 recent enquiries',
          actionLabel: 'Analyze Report',
          actionTo: '/analyzer',
        };
      }
      const pct = enq <= 1 ? 100 : enq === 2 ? 65 : 35;
      return {
        id: checkId,
        label: 'Low Recent Enquiries (≤ 1)',
        pct,
        status: enq <= 1 ? 'completed' : enq === 2 ? 'in_progress' : 'action_needed',
        currentText: `${enq} recent credit enquiry${enq === 1 ? '' : 'ies'}`,
        targetText: '≤ 1 before applying',
        actionLabel: 'Check Readiness',
        actionTo: '/apply-or-wait',
      };
    }

    case 'emergency_buffer': {
      if (!latestAssessment) {
        return {
          id: checkId,
          label: 'Emergency Savings Buffer (3+ mo)',
          pct: 0,
          status: 'pending',
          currentText: 'Complete cash-flow assessment',
          targetText: '3+ months covered',
          actionLabel: 'Run Assessment',
          actionTo: '/first-credit-path',
        };
      }
      const pct = clampPct((emergencyMonths / 3) * 100);
      return {
        id: checkId,
        label: 'Emergency Savings Buffer (3+ mo)',
        pct,
        status: pct === 100 ? 'completed' : pct >= 50 ? 'in_progress' : 'action_needed',
        currentText: `${emergencyMonths.toFixed(1)} months covered`,
        targetText: '3.0+ months expenses',
        actionLabel: 'Update Buffer',
        actionTo: '/first-credit-path',
      };
    }

    case 'risk_simulation': {
      const hasRisk = Boolean(
        simByType.income_decrease ||
          simByType.medical_expense ||
          simByType.household_emergency ||
          simByType.new_loan ||
          simByType.temporary_income_loss ||
          simByType.expense_increase
      );
      return {
        id: checkId,
        label: 'Life-Event Cash-Flow Stress Test',
        pct: hasRisk ? 100 : 0,
        status: hasRisk ? 'completed' : 'pending',
        currentText: hasRisk ? 'Stress test completed' : 'Not yet simulated',
        targetText: 'Verify EMI shock resilience',
        actionLabel: hasRisk ? 'Re-Run Test' : 'Run Stress Test',
        actionTo: '/risk-warning',
      };
    }

    case 'repayment_plan': {
      const hasPlan = Boolean(simByType.minimum_due_trap);
      return {
        id: checkId,
        label: 'Card Repayment Plan Checked',
        pct: hasPlan ? 100 : 0,
        status: hasPlan ? 'completed' : 'pending',
        currentText: hasPlan ? 'Repayment schedule calculated' : 'Not checked yet',
        targetText: 'Avoid minimum-due trap',
        actionLabel: hasPlan ? 'Review Plan' : 'Open Calculator',
        actionTo: '/minimum-due',
      };
    }

    case 'loan_readiness': {
      const sim = simByType.loan_readiness;
      const verdict = sim?.calculatedResults?.verdict || null;
      return {
        id: checkId,
        label: 'Apply or Wait? Final Evaluation',
        pct: !sim ? 0 : verdict === 'APPLY' ? 100 : verdict === 'FIX FIRST' ? 65 : 35,
        status: !sim ? 'pending' : verdict === 'APPLY' ? 'completed' : verdict === 'FIX FIRST' ? 'in_progress' : 'action_needed',
        currentText: sim ? `Latest verdict: ${verdict}` : 'Not evaluated yet',
        targetText: 'Verdict: APPLY',
        actionLabel: sim ? 'Re-Evaluate' : 'Check Readiness',
        actionTo: '/apply-or-wait',
      };
    }

    case 'score_target': {
      if (score === null) {
        return {
          id: checkId,
          label: `Target Score ${targetScore}+`,
          pct: 0,
          status: 'pending',
          currentText: 'No established score yet',
          targetText: `${targetScore}+ credit score`,
          actionLabel: 'Analyze Report',
          actionTo: '/analyzer',
        };
      }
      const pct = score >= targetScore ? 100 : clampPct(((score - 300) / (targetScore - 300)) * 100);
      return {
        id: checkId,
        label: `Target Score ${targetScore}+`,
        pct,
        status: score >= targetScore ? 'completed' : score >= 700 ? 'in_progress' : 'action_needed',
        currentText: `Current: ${score} / 900`,
        targetText: `Target: ${targetScore}+`,
        actionLabel: 'View Score Factors',
        actionTo: '/analyzer',
      };
    }

    default:
      return {
        id: checkId,
        label: 'Profile Check',
        pct: 0,
        status: 'pending',
        currentText: 'Pending',
        targetText: 'Complete',
        actionLabel: 'Open Dashboard',
        actionTo: '/dashboard',
      };
  }
};

const GOAL_BLUEPRINTS = {
  home_loan: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Audit Credit Profile & Debt', subtitle: 'Report analyzed & overdue dues checked', checks: ['audit_report', 'clear_overdue'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Lower Credit Utilization', subtitle: 'Bring card usage comfortably below 30%', checks: ['utilization_target', 'repayment_plan'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Improve', title: 'Maintain Payment Discipline', subtitle: 'Track EMIs and confirm timely payments', checks: ['emi_tracking'] },
    { id: 'm4', monthLabel: 'Month 4', phase: 'Stabilize', title: 'Protect Enquiries & Buffer', subtitle: 'Keep enquiries low & build 3+ mo savings', checks: ['enquiries_check', 'emergency_buffer'] },
    { id: 'm5', monthLabel: 'Month 5', phase: 'Stabilize', title: 'Stress-Test Affordability', subtitle: 'Verify cash flow against unexpected events', checks: ['risk_simulation'] },
    { id: 'm6', monthLabel: 'Month 6', phase: 'Apply', title: 'Final Readiness Check', subtitle: 'Evaluate loan readiness & score target', checks: ['loan_readiness', 'score_target'] },
  ],
  car_loan: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Review Credit & Overdues', subtitle: 'Analyze existing balances and history', checks: ['audit_report', 'clear_overdue'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Optimize Utilization & Buffer', subtitle: 'Lower card debt & track savings cushion', checks: ['utilization_target', 'emergency_buffer'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Stabilize', title: 'Enquiries & EMI Discipline', subtitle: 'Keep enquiries low & payments on time', checks: ['enquiries_check', 'emi_tracking'] },
    { id: 'm4', monthLabel: 'Month 4', phase: 'Apply', title: 'Final Readiness Evaluation', subtitle: 'Check Apply or Wait? and stress test', checks: ['risk_simulation', 'loan_readiness'] },
  ],
  personal_loan: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Audit Cash Flow & Debt', subtitle: 'Check credit report and overdues', checks: ['audit_report', 'clear_overdue'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Lower Revolving Debt', subtitle: 'Bring utilization down & plan payoff', checks: ['utilization_target', 'repayment_plan'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Stabilize', title: 'Guard Enquiries & EMIs', subtitle: 'Pause extra applications & stay on time', checks: ['enquiries_check', 'emi_tracking'] },
    { id: 'm4', monthLabel: 'Month 4', phase: 'Apply', title: 'Final Affordability Check', subtitle: 'Verify cash-flow stress & verdict', checks: ['risk_simulation', 'loan_readiness'] },
  ],
  credit_card_upgrade: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Audit Current Card Profile', subtitle: 'Verify report & zero overdue items', checks: ['audit_report', 'clear_overdue'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Optimize Utilization Below 30%', subtitle: 'Lower card ratio & review repayment', checks: ['utilization_target', 'repayment_plan'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Apply', title: 'Score & Enquiry Readiness', subtitle: 'Verify enquiries, EMIs & score benchmark', checks: ['enquiries_check', 'emi_tracking', 'score_target'] },
  ],
  reduce_utilization: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Analyze Current Utilization', subtitle: 'Inspect exact credit limit & card usage', checks: ['audit_report', 'repayment_plan'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Hit 30% Utilization Target', subtitle: 'Driven live by your latest credit data', checks: ['utilization_target'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Apply', title: 'Protect Score & Payment Streak', subtitle: 'Zero overdues & target score progress', checks: ['clear_overdue', 'emi_tracking', 'score_target'] },
  ],
  build_habits: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Set Up Payment Tracking', subtitle: 'Track EMIs and run cash-flow assessment', checks: ['emi_tracking', 'emergency_buffer'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Protect Credit Utilization', subtitle: 'Check repayment plan & card usage', checks: ['utilization_target', 'repayment_plan'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Stabilize', title: 'Stress-Test Resilience', subtitle: 'Run life-event simulation', checks: ['risk_simulation', 'clear_overdue'] },
  ],
  first_credit_card: [
    { id: 'm1', monthLabel: 'Month 1', phase: 'Plan', title: 'Assess Financial Readiness', subtitle: 'Check income, savings & monthly buffer', checks: ['emergency_buffer'] },
    { id: 'm2', monthLabel: 'Month 2', phase: 'Improve', title: 'Build Payment Discipline', subtitle: 'Track bills & test cash-flow resilience', checks: ['emi_tracking', 'risk_simulation'] },
    { id: 'm3', monthLabel: 'Month 3', phase: 'Apply', title: 'Understand Repayment Traps', subtitle: 'Check minimum-due trap & readiness', checks: ['repayment_plan', 'loan_readiness'] },
  ],
};

/**
 * Hydrates a goal document with live, backend-computed milestone percentages
 * grounded in real MongoDB records — zero manual todo checkboxes.
 */
const enrichGoalWithDynamicProgress = (goalDoc, ctx) => {
  const goal = typeof goalDoc.toObject === 'function' ? goalDoc.toObject() : { ...goalDoc };
  const blueprint = GOAL_BLUEPRINTS[goal.goalType] || GOAL_BLUEPRINTS.home_loan;

  const dynamicMilestones = blueprint.map((step) => {
    const metrics = step.checks.map((checkId) => evaluateCheck(checkId, ctx, { targetScore: 750 }));
    const stepPct =
      metrics.length > 0
        ? clampPct(metrics.reduce((sum, m) => sum + m.pct, 0) / metrics.length)
        : 0;
    const status =
      stepPct === 100
        ? 'Completed'
        : metrics.some((m) => m.status === 'action_needed')
          ? 'Action Needed'
          : stepPct > 0
            ? 'In Progress'
            : 'Pending';

    return {
      id: step.id,
      monthLabel: step.monthLabel,
      phase: step.phase,
      title: step.title,
      subtitle: step.subtitle,
      progress: stepPct,
      status,
      metrics,
    };
  });

  const overallProgress =
    dynamicMilestones.length > 0
      ? clampPct(dynamicMilestones.reduce((sum, m) => sum + m.progress, 0) / dynamicMilestones.length)
      : 0;

  const completedStepsCount = dynamicMilestones.filter((m) => m.progress === 100).length;

  return {
    ...goal,
    isDynamic: true,
    progress: overallProgress,
    status: overallProgress === 100 ? 'completed' : 'active',
    completedStepsCount,
    totalStepsCount: dynamicMilestones.length,
    dynamicMilestones,
  };
};

module.exports = { loadUserProgressContext, enrichGoalWithDynamicProgress };
