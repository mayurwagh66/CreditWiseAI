const { round2, clamp } = require('./validators');

const calculateUtilization = (outstandingBalance, creditLimit) => {
  const limit = Number(creditLimit);
  const balance = Math.max(0, Number(outstandingBalance) || 0);
  if (!Number.isFinite(limit) || limit <= 0) {
    return 0;
  }
  return round2((balance / limit) * 100);
};

const calculateAvailableCredit = (creditLimit, outstandingBalance) => {
  const limit = Math.max(0, Number(creditLimit) || 0);
  const balance = Math.max(0, Number(outstandingBalance) || 0);
  return round2(Math.max(0, limit - balance));
};

const getUtilizationBand = (utilization) => {
  if (utilization <= 30) return { label: 'Low', color: 'green', risk: 'healthy' };
  if (utilization <= 50) return { label: 'Moderate', color: 'amber', risk: 'warning' };
  return { label: 'High', color: 'red', risk: 'critical' };
};

const getScoreBand = (score) => {
  if (score === null || score === undefined) {
    return { label: 'No History', color: 'slate' };
  }
  if (score >= 750) return { label: 'Excellent', color: 'green' };
  if (score >= 700) return { label: 'Good', color: 'green' };
  if (score >= 650) return { label: 'Fair', color: 'amber' };
  return { label: 'Needs Work', color: 'red' };
};

const calculateCashFlowBuffer = ({
  monthlyIncome = 0,
  existingEMI = 0,
  essentialExpenses = 0,
  otherObligations = 0,
}) => {
  const buffer =
    (Number(monthlyIncome) || 0) -
    (Number(existingEMI) || 0) -
    (Number(essentialExpenses) || 0) -
    (Number(otherObligations) || 0);
  return round2(buffer);
};

/**
 * Deterministic overall financial habit health indicator (0-100).
 * NOT a bureau credit score.
 */
const calculateFinancialHealthIndicator = ({
  utilization = 0,
  emiToIncomeRatio = 0,
  missedPayments = 0,
  recentEnquiries = 0,
  hasEmergencyBuffer = true,
  hasCreditReport = true,
}) => {
  let score = 100;

  if (hasCreditReport) {
    if (utilization > 70) score -= 22;
    else if (utilization > 50) score -= 12;
    else if (utilization > 30) score -= 6;
  }

  if (emiToIncomeRatio > 50) score -= 25;
  else if (emiToIncomeRatio > 40) score -= 15;
  else if (emiToIncomeRatio > 30) score -= 5;

  if (missedPayments > 0) {
    score -= Math.min(30, missedPayments * 12);
  }

  if (recentEnquiries >= 4) score -= 12;
  else if (recentEnquiries >= 2) score -= 4;

  if (!hasEmergencyBuffer) score -= 10;

  const finalScore = Math.round(clamp(score, 15, 100));
  let label = 'Good Health';
  let summary = 'Your overall financial habits are on track.';
  if (finalScore < 50) {
    label = 'Needs Attention';
    summary = 'Focus on overdue payments, cash-flow buffer, and utilization first.';
  } else if (finalScore < 75) {
    label = 'Fair Health';
    summary = 'A few targeted improvements can noticeably strengthen your habits.';
  }

  return { score: finalScore, label, summary };
};

module.exports = {
  calculateUtilization,
  calculateAvailableCredit,
  getUtilizationBand,
  getScoreBand,
  calculateCashFlowBuffer,
  calculateFinancialHealthIndicator,
};
