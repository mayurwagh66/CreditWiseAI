const { round2 } = require('../utils/validators');

const MAX_MONTHS = 600; // 50-year hard cap to prevent infinite loops

/**
 * Simulates month-by-month credit card debt repayment.
 * 1. Calculate monthly interest
 * 2. Add interest to outstanding balance
 * 3. Subtract monthly payment
 * 4. Repeat until zero or MAX_MONTHS
 */
const simulateRepaymentSchedule = ({
  balance,
  monthlyInterestRatePercent,
  getMonthlyPayment,
}) => {
  let currentBalance = Number(balance);
  const monthlyRate = Number(monthlyInterestRatePercent) / 100;
  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;
  let unpayable = false;
  let warning = null;
  const schedule = [{ month: 0, balance: round2(currentBalance), interest: 0, payment: 0, cumulativeInterest: 0 }];

  if (currentBalance <= 0) {
    return {
      months: 0,
      totalInterest: 0,
      totalRepayment: 0,
      unpayable: false,
      warning: null,
      schedule,
    };
  }

  while (currentBalance > 0.01 && months < MAX_MONTHS) {
    months += 1;
    const interest = currentBalance * monthlyRate;
    const balanceWithInterest = currentBalance + interest;
    const intendedPayment = Math.max(0, Number(getMonthlyPayment(balanceWithInterest, currentBalance)) || 0);

    // Check if debt is not decreasing
    if (months === 1 && intendedPayment <= interest && monthlyRate > 0) {
      unpayable = true;
      warning = `Monthly payment (₹${round2(intendedPayment).toLocaleString('en-IN')}) does not exceed the first month's interest (₹${round2(interest).toLocaleString('en-IN')}). The balance will grow or never be cleared.`;
      schedule.push({
        month: months,
        balance: round2(balanceWithInterest - intendedPayment),
        interest: round2(interest),
        payment: round2(intendedPayment),
        cumulativeInterest: round2(interest),
      });
      // Project a few months to visualize stagnation/growth
      let projBalance = balanceWithInterest - intendedPayment;
      let projInterest = interest;
      for (let m = 2; m <= 12; m += 1) {
        const i = projBalance * monthlyRate;
        const p = Math.max(0, Number(getMonthlyPayment(projBalance + i, projBalance)) || 0);
        projBalance = projBalance + i - p;
        projInterest += i;
        schedule.push({
          month: m,
          balance: round2(projBalance),
          interest: round2(i),
          payment: round2(p),
          cumulativeInterest: round2(projInterest),
        });
      }
      return {
        months: null,
        totalInterest: null,
        totalRepayment: null,
        unpayable: true,
        warning,
        firstMonthInterest: round2(interest),
        schedule,
      };
    }

    const actualPayment = Math.min(balanceWithInterest, intendedPayment);
    currentBalance = balanceWithInterest - actualPayment;
    totalInterest += interest;
    totalPaid += actualPayment;

    if (months <= 120 || months % 6 === 0 || currentBalance <= 0.01) {
      schedule.push({
        month: months,
        balance: round2(Math.max(0, currentBalance)),
        interest: round2(interest),
        payment: round2(actualPayment),
        cumulativeInterest: round2(totalInterest),
      });
    }
  }

  if (months >= MAX_MONTHS && currentBalance > 0.01) {
    unpayable = true;
    warning = 'Repayment takes longer than 50 years at the current payment amount.';
  }

  return {
    months: unpayable ? null : months,
    totalInterest: round2(totalInterest),
    totalRepayment: round2(totalPaid),
    unpayable,
    warning,
    schedule,
  };
};

/**
 * Compute required monthly payment to clear a balance in `targetMonths`
 * using the standard annuity formula (zero-rate handled safely).
 */
const calculateRequiredPaymentForTarget = (balance, monthlyInterestRatePercent, targetMonths) => {
  const P = Number(balance);
  const r = Number(monthlyInterestRatePercent) / 100;
  const n = Math.max(1, Math.round(Number(targetMonths)));
  if (P <= 0) return 0;
  if (r <= 0) return round2(P / n);
  const factor = Math.pow(1 + r, n);
  return round2((P * r * factor) / (factor - 1));
};

const calculateMinimumDueComparison = ({
  outstandingBalance,
  monthlyInterestRatePercent = 3,
  minimumPaymentPercent = 5,
  minimumFloorAmount = 500,
  customMonthlyPayment = 3000,
  targetMonths = 12,
}) => {
  const balance = Math.max(0, Number(outstandingBalance) || 0);
  const rate = Math.max(0, Number(monthlyInterestRatePercent) || 0);
  const minPct = Math.max(1, Number(minimumPaymentPercent) || 5);
  const minFloor = Math.max(0, Number(minimumFloorAmount) || 500);
  const fixedPayment = Math.max(0, Number(customMonthlyPayment) || 0);

  // Option A: Minimum Due (percentage of balance or floor, whichever is higher)
  const optionAMinDue = simulateRepaymentSchedule({
    balance,
    monthlyInterestRatePercent: rate,
    getMonthlyPayment: (balWithInt, preBalance) => Math.max(minFloor, (preBalance * minPct) / 100),
  });

  // Option B: Fixed Monthly Amount
  const optionBFixed = simulateRepaymentSchedule({
    balance,
    monthlyInterestRatePercent: rate,
    getMonthlyPayment: () => fixedPayment,
  });

  // Option C: Pay in Full (clears in month 0/1 with no revolving interest assumed)
  const optionCFull = {
    months: 1,
    totalInterest: 0,
    totalRepayment: round2(balance),
    interestAvoidedVsMinimum: optionAMinDue.totalInterest ?? 0,
    interestAvoidedVsFixed: optionBFixed.totalInterest ?? 0,
    schedule: [
      { month: 0, balance: round2(balance), interest: 0, payment: 0, cumulativeInterest: 0 },
      { month: 1, balance: 0, interest: 0, payment: round2(balance), cumulativeInterest: 0 },
    ],
  };

  // Target date helper
  const requiredMonthlyForTarget = calculateRequiredPaymentForTarget(balance, rate, targetMonths);
  const targetSim = simulateRepaymentSchedule({
    balance,
    monthlyInterestRatePercent: rate,
    getMonthlyPayment: () => requiredMonthlyForTarget,
  });

  return {
    assumptions: {
      outstandingBalance: round2(balance),
      monthlyInterestRatePercent: round2(rate),
      annualizedRateApprox: round2(rate * 12),
      minimumPaymentPercent: round2(minPct),
      minimumFloorAmount: round2(minFloor),
      customMonthlyPayment: round2(fixedPayment),
      targetMonths: Math.max(1, Math.round(Number(targetMonths) || 12)),
    },
    optionAMinDue,
    optionBFixed,
    optionCFull,
    targetPlan: {
      targetMonths: Math.max(1, Math.round(Number(targetMonths) || 12)),
      requiredMonthlyPayment: requiredMonthlyForTarget,
      totalInterest: targetSim.totalInterest,
      totalRepayment: targetSim.totalRepayment,
    },
    savingsSummary: {
      interestSavedWithFixedVsMin:
        !optionAMinDue.unpayable && !optionBFixed.unpayable
          ? round2(Math.max(0, (optionAMinDue.totalInterest || 0) - (optionBFixed.totalInterest || 0)))
          : null,
      monthsSavedWithFixedVsMin:
        !optionAMinDue.unpayable && !optionBFixed.unpayable
          ? Math.max(0, (optionAMinDue.months || 0) - (optionBFixed.months || 0))
          : null,
    },
    disclaimer:
      'These calculations are estimates based on your inputs and assume no new card purchases, taxes, late fees, or GST. Actual bank billing formulas, daily compounding, and card terms may differ. Paying only the minimum due does not always prevent interest charges or fees.',
  };
};

module.exports = {
  calculateMinimumDueComparison,
  simulateRepaymentSchedule,
  calculateRequiredPaymentForTarget,
};
