const { calculateEMI, calculateEMIToIncomeRatio } = require('../utils/emiCalculator');
const { round2 } = require('../utils/validators');

/**
 * Transparent, rule-based loan application readiness checker.
 * Never claims guaranteed lender approval or exact enquiry score drops.
 */
const evaluateLoanReadiness = ({
  loanAmount,
  loanType = 'Car Loan',
  monthlyIncome,
  existingEMI = 0,
  creditUtilization = 0,
  recentEnquiries = 0,
  hasOverduePayments = false,
  interestRatePercent = 10,
  tenureMonths = 60,
}) => {
  const newLoanEMI = calculateEMI(loanAmount, interestRatePercent, tenureMonths);
  const existingRatio = calculateEMIToIncomeRatio(existingEMI, 0, monthlyIncome);
  const totalEMIRatio = calculateEMIToIncomeRatio(existingEMI, newLoanEMI.monthlyEMI, monthlyIncome);

  const factors = [];
  let redCount = 0;
  let amberCount = 0;

  // 1. Overdue payments
  if (hasOverduePayments) {
    redCount += 1;
    factors.push({
      id: 'overdue',
      label: 'Overdue Payments',
      value: 'Yes',
      status: 'red',
      explanation: 'Active overdue payments are a serious red flag for lenders and should be cleared before applying.',
      action: 'Clear overdue balances and maintain timely payments before submitting a new application.',
    });
  } else {
    factors.push({
      id: 'overdue',
      label: 'Overdue Payments',
      value: 'None Reported',
      status: 'green',
      explanation: 'No current overdue payments were reported.',
      action: 'Continue paying all EMIs and card bills on or before their due dates.',
    });
  }

  // 2. Credit Utilization
  if (creditUtilization > 50) {
    redCount += 1;
    factors.push({
      id: 'utilization',
      label: 'Credit Utilization',
      value: `${round2(creditUtilization)}%`,
      status: 'red',
      explanation: 'High credit utilization above 50% suggests heavy reliance on revolving credit.',
      action: 'Aim to bring credit card utilization below 30% before applying.',
    });
  } else if (creditUtilization > 30) {
    amberCount += 1;
    factors.push({
      id: 'utilization',
      label: 'Credit Utilization',
      value: `${round2(creditUtilization)}%`,
      status: 'amber',
      explanation: 'Utilization is moderately elevated (30%–50%). Lowering it can improve lender comfort.',
      action: 'Pay down part of your card balance to reach 30% or lower.',
    });
  } else {
    factors.push({
      id: 'utilization',
      label: 'Credit Utilization',
      value: `${round2(creditUtilization)}%`,
      status: 'green',
      explanation: 'Utilization is within the commonly recommended 30% benchmark.',
      action: 'Keep balances low relative to your total credit limit.',
    });
  }

  // 3. Recent Enquiries
  if (recentEnquiries >= 3) {
    redCount += 1;
    factors.push({
      id: 'enquiries',
      label: 'Recent Credit Enquiries',
      value: `${recentEnquiries}`,
      status: 'red',
      explanation: 'Three or more recent enquiries may signal credit hunger to lenders.',
      action: 'Pause new loan/card applications for 3–6 months where possible.',
    });
  } else if (recentEnquiries === 2) {
    amberCount += 1;
    factors.push({
      id: 'enquiries',
      label: 'Recent Credit Enquiries',
      value: `${recentEnquiries}`,
      status: 'amber',
      explanation: 'Multiple recent enquiries warrant caution before submitting another application.',
      action: 'Apply selectively rather than checking multiple lenders simultaneously.',
    });
  } else {
    factors.push({
      id: 'enquiries',
      label: 'Recent Credit Enquiries',
      value: `${recentEnquiries}`,
      status: 'green',
      explanation: 'Low number of recent credit applications.',
      action: 'Keep future applications purposeful and spaced out.',
    });
  }

  // 4. Total EMI-to-Income Ratio (existing + proposed new EMI)
  if (totalEMIRatio > 50) {
    redCount += 1;
    factors.push({
      id: 'emi_ratio',
      label: 'Total EMI-to-Income Ratio',
      value: `${totalEMIRatio}%`,
      status: 'red',
      explanation: `With the new EMI (₹${newLoanEMI.monthlyEMI.toLocaleString('en-IN')}), total EMIs would take ${totalEMIRatio}% of your monthly income.`,
      action: 'Consider a smaller loan amount, longer tenure, or clearing existing debt first.',
    });
  } else if (totalEMIRatio > 40) {
    amberCount += 1;
    factors.push({
      id: 'emi_ratio',
      label: 'Total EMI-to-Income Ratio',
      value: `${totalEMIRatio}%`,
      status: 'amber',
      explanation: `Projected EMI burden of ${totalEMIRatio}% sits above the comfortable 40% guideline.`,
      action: 'Verify that essential expenses and savings still fit comfortably after the new EMI.',
    });
  } else {
    factors.push({
      id: 'emi_ratio',
      label: 'Total EMI-to-Income Ratio',
      value: `${totalEMIRatio}%`,
      status: 'green',
      explanation: `Projected EMI burden of ${totalEMIRatio}% stays within the recommended 40% comfort zone.`,
      action: 'Maintain an emergency buffer alongside your monthly EMI commitments.',
    });
  }

  // Determine overall recommendation
  let verdict = 'APPLY';
  let verdictColor = 'green';
  let verdictSummary =
    'Based on the available information, there are no major financial readiness concerns. This is not a lender approval.';

  if (redCount >= 2 || hasOverduePayments) {
    verdict = 'WAIT';
    verdictColor = 'red';
    verdictSummary =
      'Multiple important financial indicators need strengthening. Consider pausing this application to reduce risk and improve readiness first.';
  } else if (redCount === 1 || amberCount >= 2) {
    verdict = 'FIX FIRST';
    verdictColor = 'amber';
    verdictSummary =
      'One or more key financial factors need attention. Addressing these items first could make your application more comfortable and sustainable.';
  }

  // Tenure comparison (3 alternative tenures)
  const baseYears = Math.max(1, Math.round(tenureMonths / 12));
  const candidateMonths = Array.from(
    new Set([Math.max(12, (baseYears - 2) * 12), Math.max(12, baseYears * 12), (baseYears + 2) * 12])
  ).sort((a, b) => a - b);

  const tenureComparison = candidateMonths.map((months) => {
    const sim = calculateEMI(loanAmount, interestRatePercent, months);
    return {
      tenureMonths: months,
      tenureYears: round2(months / 12),
      monthlyEMI: sim.monthlyEMI,
      totalInterest: sim.totalInterest,
      totalPayment: sim.totalPayment,
      emiToIncomeRatio: calculateEMIToIncomeRatio(existingEMI, sim.monthlyEMI, monthlyIncome),
    };
  });

  const nextActions = factors.filter((f) => f.status !== 'green').map((f) => f.action);
  if (nextActions.length === 0) {
    nextActions.push('Compare final lender terms, processing fees, and prepayment clauses carefully.');
    nextActions.push('Avoid submitting multiple simultaneous loan applications.');
  }

  return {
    loanType,
    verdict,
    verdictColor,
    verdictSummary,
    newLoanEMI,
    existingEMIRatio: existingRatio,
    totalEMIRatio,
    factors,
    nextActions,
    tenureComparison,
    disclaimer:
      'This readiness check uses transparent rule-based thresholds on your entered data. It does not guarantee lender approval or predict exact bureau score changes.',
  };
};

module.exports = { evaluateLoanReadiness };
