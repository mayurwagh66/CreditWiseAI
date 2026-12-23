const { round2 } = require('./validators');

/**
 * Calculate monthly EMI using the standard reducing balance formula.
 * Handles zero-interest loans separately to avoid division by zero.
 */
const calculateEMI = (principal, annualRatePercent, tenureMonths) => {
  const P = Number(principal);
  const annualRate = Number(annualRatePercent);
  const n = Math.round(Number(tenureMonths));

  if (!Number.isFinite(P) || P <= 0 || !Number.isFinite(n) || n <= 0) {
    return {
      monthlyEMI: 0,
      totalPayment: 0,
      totalInterest: 0,
      principal: 0,
      tenureMonths: 0,
      annualRatePercent: 0,
    };
  }

  if (!Number.isFinite(annualRate) || annualRate <= 0) {
    const monthlyEMI = P / n;
    return {
      monthlyEMI: round2(monthlyEMI),
      totalPayment: round2(P),
      totalInterest: 0,
      principal: round2(P),
      tenureMonths: n,
      annualRatePercent: 0,
    };
  }

  const r = annualRate / 12 / 100;
  const factor = Math.pow(1 + r, n);
  const emi = (P * r * factor) / (factor - 1);
  const totalPayment = emi * n;
  const totalInterest = totalPayment - P;

  return {
    monthlyEMI: round2(emi),
    totalPayment: round2(totalPayment),
    totalInterest: round2(totalInterest),
    principal: round2(P),
    tenureMonths: n,
    annualRatePercent: round2(annualRate),
  };
};

const calculateEMIToIncomeRatio = (existingEMI, proposedEMI, monthlyIncome) => {
  const income = Number(monthlyIncome);
  if (!Number.isFinite(income) || income <= 0) return 0;
  const totalEMI = Math.max(0, Number(existingEMI) || 0) + Math.max(0, Number(proposedEMI) || 0);
  return round2((totalEMI / income) * 100);
};

module.exports = { calculateEMI, calculateEMIToIncomeRatio };
