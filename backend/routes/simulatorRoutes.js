const express = require('express');
const ScenarioSimulation = require('../models/ScenarioSimulation');
const { protect } = require('../middleware/authMiddleware');
const {
  calculateUtilization,
  calculateAvailableCredit,
  getUtilizationBand,
} = require('../utils/creditCalculations');
const { validateNonNegative, validatePositive, round2 } = require('../utils/validators');

const router = express.Router();

// POST /api/simulator/scenario
router.post('/scenario', protect, async (req, res, next) => {
  try {
    const limitV = validatePositive(req.body.creditLimit, 'Credit limit');
    const balV = validateNonNegative(req.body.currentBalance, 'Current outstanding balance');
    const repayV = validateNonNegative(req.body.repaymentAmount || 0, 'Proposed repayment amount');
    const extraSpendV = validateNonNegative(req.body.additionalSpend || 0, 'Additional spend');

    for (const v of [limitV, balV, repayV, extraSpendV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const creditLimit = limitV.value;
    const currentBalance = balV.value;
    const simulatedBalance = Math.max(0, round2(currentBalance - repayV.value + extraSpendV.value));

    const currentUtilization = calculateUtilization(currentBalance, creditLimit);
    const simulatedUtilization = calculateUtilization(simulatedBalance, creditLimit);
    const utilizationDelta = round2(simulatedUtilization - currentUtilization);
    const currentAvailable = calculateAvailableCredit(creditLimit, currentBalance);
    const simulatedAvailable = calculateAvailableCredit(creditLimit, simulatedBalance);
    const balanceReduction = round2(currentBalance - simulatedBalance);

    const results = {
      creditLimit,
      currentBalance,
      simulatedBalance,
      repaymentAmount: repayV.value,
      additionalSpend: extraSpendV.value,
      balanceReduction,
      currentUtilization,
      simulatedUtilization,
      utilizationDelta,
      currentBand: getUtilizationBand(currentUtilization),
      simulatedBand: getUtilizationBand(simulatedUtilization),
      currentAvailableCredit: currentAvailable,
      simulatedAvailableCredit: simulatedAvailable,
      target30Balance: round2(creditLimit * 0.3),
      amountToReach30: round2(Math.max(0, simulatedBalance - creditLimit * 0.3)),
      disclaimer:
        'Shows simulated utilization and available credit changes only. Actual credit bureau score changes depend on multiple factors and reporting dates.',
    };

    const simulation = await ScenarioSimulation.create({
      userId: req.user._id,
      scenarioType: 'credit_utilization',
      inputValues: {
        creditLimit,
        currentBalance,
        repaymentAmount: repayV.value,
        additionalSpend: extraSpendV.value,
      },
      calculatedResults: results,
      recommendations:
        simulatedUtilization <= 30
          ? ['Simulated utilization is within the recommended 30% range.']
          : [`Pay an additional ₹${results.amountToReach30.toLocaleString('en-IN')} to reach the 30% utilization benchmark.`],
    });

    return res.json({ success: true, simulationId: simulation._id, results });
  } catch (error) {
    return next(error);
  }
});

// GET /api/simulator/history
router.get('/history', protect, async (req, res, next) => {
  try {
    const history = await ScenarioSimulation.find({
      userId: req.user._id,
      scenarioType: 'credit_utilization',
    })
      .sort({ createdAt: -1 })
      .limit(10);
    return res.json({ success: true, history });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
