const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateEMI, calculateEMIToIncomeRatio } = require('../utils/emiCalculator');
const {
  calculateUtilization,
  calculateAvailableCredit,
  calculateCashFlowBuffer,
} = require('../utils/creditCalculations');
const { calculateMinimumDueComparison } = require('../services/repaymentCalculator');
const { evaluateLoanReadiness } = require('../services/loanReadinessService');
const { simulateFinancialRisk } = require('../services/riskSimulationService');
const { parseCreditReportText } = require('../services/creditAnalysisService');

test('Credit utilization handles normal and zero limit safely', () => {
  assert.equal(calculateUtilization(30000, 50000), 60);
  assert.equal(calculateUtilization(15000, 50000), 30);
  assert.equal(calculateUtilization(10000, 0), 0);
  assert.equal(calculateAvailableCredit(50000, 30000), 20000);
});

test('EMI calculation handles standard and zero-interest loans', () => {
  const std = calculateEMI(500000, 10, 60);
  assert.ok(std.monthlyEMI > 10600 && std.monthlyEMI < 10650);
  assert.ok(std.totalInterest > 130000);

  const zero = calculateEMI(120000, 0, 12);
  assert.equal(zero.monthlyEMI, 10000);
  assert.equal(zero.totalInterest, 0);

  assert.equal(calculateEMIToIncomeRatio(8000, 10000, 40000), 45);
  assert.equal(calculateEMIToIncomeRatio(8000, 10000, 0), 0);
});

test('Minimum due trap calculator warns when payment <= monthly interest', () => {
  const res = calculateMinimumDueComparison({
    outstandingBalance: 30000,
    monthlyInterestRatePercent: 3,
    minimumPaymentPercent: 5,
    minimumFloorAmount: 500,
    customMonthlyPayment: 800, // less than first month interest of ₹900
    targetMonths: 12,
  });
  assert.equal(res.optionBFixed.unpayable, true);
  assert.match(res.optionBFixed.warning, /does not exceed/i);
  assert.ok(res.targetPlan.requiredMonthlyPayment > 2900);
});

test('Minimum due trap compares ₹1,500 vs ₹3,000 vs full repayment', () => {
  const res = calculateMinimumDueComparison({
    outstandingBalance: 30000,
    monthlyInterestRatePercent: 3,
    minimumPaymentPercent: 5,
    minimumFloorAmount: 1500,
    customMonthlyPayment: 3000,
    targetMonths: 10,
  });
  assert.equal(res.optionAMinDue.unpayable, false);
  assert.equal(res.optionBFixed.unpayable, false);
  assert.ok(res.optionAMinDue.totalInterest > res.optionBFixed.totalInterest);
  assert.equal(res.optionCFull.totalInterest, 0);
});

test('Cash flow buffer & early warning simulation detect pressure accurately', () => {
  assert.equal(
    calculateCashFlowBuffer({ monthlyIncome: 30000, existingEMI: 8000, essentialExpenses: 12000 }),
    10000
  );
  const sim = simulateFinancialRisk({
    monthlyIncome: 30000,
    monthlyEMI: 8000,
    essentialExpenses: 12000,
    savings: 30000,
    scenarioType: 'income_decrease',
    shockAmount: 5000,
  });
  assert.equal(sim.current.remainingBuffer, 10000);
  assert.equal(sim.simulated.remainingBuffer, 5000);
  assert.equal(sim.riskLevel, 'green');

  const stress = simulateFinancialRisk({
    monthlyIncome: 30000,
    monthlyEMI: 12000,
    essentialExpenses: 16000,
    savings: 5000,
    scenarioType: 'income_decrease',
    shockAmount: 5000,
  });
  assert.equal(stress.riskLevel, 'red');
});

test('Apply or Wait? returns WAIT for overdue + high utilization + enquiries', () => {
  const evalRes = evaluateLoanReadiness({
    loanAmount: 500000,
    loanType: 'Car Loan',
    monthlyIncome: 40000,
    existingEMI: 18000,
    creditUtilization: 70,
    recentEnquiries: 3,
    hasOverduePayments: true,
    interestRatePercent: 10,
    tenureMonths: 60,
  });
  assert.equal(evalRes.verdict, 'WAIT');
  assert.equal(evalRes.verdictColor, 'red');
});

test('PDF parser handles fallback rupee glyphs, Indian commas, parenthetical ranges, and accounts', () => {
  const sampleText = `
    CreditWise AI SIMULATED SAMPLE DEMO DATA — NOT AN OFFICIAL CREDIT BUREAU REPORT
    Not issued by CIBIL, Experian, Equifax or CRIF High Mark.
    Credit Score Summary 680 FAIR
    Total accounts3Active accounts3
    Total credit limitn5,00,000Total outstandingn2,18,000
    Credit utilization43.6%Recent enquiries (6 months)3
    Overdue amountn0Missed payments (last 12 months)0
    Credit cardSample Bank AXXXX-6712Activen2,00,000n82,000
    Personal loanSample Bank BXXXX-9045Activen2,00,000n1,20,000
    Consumer loanSample Finance CXXXX-3378Activen1,00,000n16,000
  `;
  const parsed = parseCreditReportText(sampleText);
  assert.equal(parsed.isSimulatedSample, true);
  assert.equal(parsed.creditScore, 680);
  assert.equal(parsed.creditLimit, 500000);
  assert.equal(parsed.outstandingBalance, 218000);
  assert.equal(parsed.creditUtilization, 43.6);
  assert.equal(parsed.activeLoans, 3);
  assert.equal(parsed.recentEnquiries, 3);
  assert.equal(parsed.missedPayments, 0);
  assert.equal(parsed.accounts.length, 3);
});

test('PDF parser handles Equifax-style value-before-label score, card utilization separation, and late markers', () => {
  const equifaxText = `
    DEMO • NOT VALID FICTIONAL SAMPLE • NOT AN OFFICIAL EQUIFAX CREDIT REPORT
    680 Credit score band Illustrative / Fair
    Total credit accounts4 Open accounts3 Closed accounts1
    Total sanctioned / credit limitn12,00,000 Total current outstandingn8,42,500
    Overdue amountn2,500 Recent credit enquiries (last 6 months)3
    Demo National BankCredit cardAug 2022n1,00,000n72,000Open
    Sample Housing FinanceHome loanJan 2023n10,00,000n7,20,000Open
    Example Auto FinanceVehicle loanJun 2024n1,00,000n50,500Open
    Demo Retail CreditConsumer durableMar 2021n50,000n0Closed
    Credit card limitn1,00,000 Reported card balancen72,000 Utilization ratio72%
    One 30-day late marker on the credit card. Two 30-day late markers.
  `;
  const parsed = parseCreditReportText(equifaxText);
  assert.equal(parsed.creditScore, 680);
  assert.equal(parsed.creditLimit, 100000);
  assert.equal(parsed.outstandingBalance, 72000);
  assert.equal(parsed.creditUtilization, 72);
  assert.equal(parsed.activeLoans, 3);
  assert.equal(parsed.recentEnquiries, 3);
  assert.equal(parsed.missedPayments, 2);
  assert.equal(parsed.accounts.length, 4);
});
