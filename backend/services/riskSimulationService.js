const { calculateCashFlowBuffer } = require('../utils/creditCalculations');
const { round2 } = require('../utils/validators');

const SCENARIO_META = {
  income_decrease: { label: 'Monthly Income Decrease', unit: 'monthly' },
  medical_expense: { label: 'Unexpected Medical Expense', unit: 'one_time' },
  household_emergency: { label: 'Emergency Household Expense', unit: 'one_time' },
  new_loan: { label: 'New Loan Commitment', unit: 'monthly' },
  temporary_income_loss: { label: 'Temporary Loss of Income', unit: 'months' },
  expense_increase: { label: 'Increase in Monthly Expenses', unit: 'monthly' },
};

/**
 * Estimates cash-flow stress before a financial shock impacts repayment habits.
 * Does NOT claim to predict actual defaults or bureau score changes.
 */
const simulateFinancialRisk = ({
  monthlyIncome = 0,
  monthlyEMI = 0,
  essentialExpenses = 0,
  otherObligations = 0,
  savings = 0,
  scenarioType = 'income_decrease',
  shockAmount = 0,
  shockMonths = 1,
}) => {
  const currentBuffer = calculateCashFlowBuffer({
    monthlyIncome,
    existingEMI: monthlyEMI,
    essentialExpenses,
    otherObligations,
  });

  let simulatedIncome = monthlyIncome;
  let simulatedEMI = monthlyEMI;
  let simulatedExpenses = essentialExpenses;
  let simulatedSavings = savings;
  let oneTimeImpact = 0;

  switch (scenarioType) {
    case 'income_decrease':
      simulatedIncome = Math.max(0, monthlyIncome - shockAmount);
      break;
    case 'medical_expense':
    case 'household_emergency':
      oneTimeImpact = Math.max(0, shockAmount);
      simulatedSavings = savings - oneTimeImpact;
      break;
    case 'new_loan':
      simulatedEMI = monthlyEMI + Math.max(0, shockAmount);
      break;
    case 'temporary_income_loss': {
      const months = Math.max(1, Math.min(24, Math.round(Number(shockMonths) || 1)));
      simulatedIncome = 0;
      oneTimeImpact = (monthlyEMI + essentialExpenses + otherObligations) * months;
      simulatedSavings = savings - oneTimeImpact;
      break;
    }
    case 'expense_increase':
      simulatedExpenses = essentialExpenses + Math.max(0, shockAmount);
      break;
    default:
      break;
  }

  const simulatedBuffer = calculateCashFlowBuffer({
    monthlyIncome: simulatedIncome,
    existingEMI: simulatedEMI,
    essentialExpenses: simulatedExpenses,
    otherObligations,
  });

  const monthlyObligations = simulatedEMI + simulatedExpenses + otherObligations;
  const emergencyMonthsCovered =
    monthlyObligations > 0 ? round2(Math.max(0, simulatedSavings) / monthlyObligations) : 0;

  // Determine Green / Amber / Red cash-flow stress indicator
  let riskLevel = 'green';
  let riskLabel = 'Comfortable Estimated Cash Flow';
  const recommendations = [];

  if (simulatedBuffer < 0 || simulatedSavings < 0) {
    riskLevel = 'red';
    riskLabel = 'Potential Cash-Flow Shortfall';
    recommendations.push(
      'Estimated obligations exceed available cash flow or savings under this scenario.'
    );
    recommendations.push(
      'Prioritize essential living costs and fixed EMIs first; avoid revolving credit card debt to plug the gap.'
    );
    recommendations.push(
      'Review discretionary spending and speak proactively with lenders early if you expect genuine payment stress.'
    );
  } else if (simulatedBuffer < monthlyIncome * 0.15 || (oneTimeImpact > 0 && emergencyMonthsCovered < 2)) {
    riskLevel = 'amber';
    riskLabel = 'Reduced Financial Buffer';
    recommendations.push(
      'Your estimated monthly buffer becomes tight under this event, leaving limited room for surprises.'
    );
    recommendations.push(
      'Pause optional purchases and direct surplus cash toward building a 3–6 month emergency fund.'
    );
    recommendations.push(
      'Avoid committing to new EMIs until your safety cushion recovers.'
    );
  } else {
    riskLevel = 'green';
    riskLabel = 'Comfortable Estimated Cash Flow';
    recommendations.push(
      'Your estimated cash flow remains positive with manageable room for regular obligations.'
    );
    recommendations.push(
      'Keep automating savings and maintain on-time payment reminders to preserve your margin of safety.'
    );
  }

  const bufferChange = round2(simulatedBuffer - currentBuffer);
  const meta = SCENARIO_META[scenarioType] || SCENARIO_META.income_decrease;

  return {
    scenarioType,
    scenarioLabel: meta.label,
    current: {
      monthlyIncome: round2(monthlyIncome),
      monthlyEMI: round2(monthlyEMI),
      essentialExpenses: round2(essentialExpenses),
      otherObligations: round2(otherObligations),
      savings: round2(savings),
      remainingBuffer: currentBuffer,
    },
    simulated: {
      monthlyIncome: round2(simulatedIncome),
      monthlyEMI: round2(simulatedEMI),
      essentialExpenses: round2(simulatedExpenses),
      otherObligations: round2(otherObligations),
      savingsAfterShock: round2(simulatedSavings),
      remainingBuffer: simulatedBuffer,
      oneTimeImpact: round2(oneTimeImpact),
      emergencyMonthsCovered,
    },
    bufferChange,
    riskLevel,
    riskLabel,
    recommendations,
    disclaimer:
      'Estimates cash-flow stress strictly from user-provided numbers. This does not predict actual loan defaults or bureau credit score changes.',
  };
};

module.exports = { simulateFinancialRisk, SCENARIO_META };
