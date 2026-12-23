const express = require('express');
const ScenarioSimulation = require('../models/ScenarioSimulation');
const { protect } = require('../middleware/authMiddleware');
const { calculateMinimumDueComparison } = require('../services/repaymentCalculator');
const { validatePositive, validateNonNegative } = require('../utils/validators');

const router = express.Router();

// POST /api/repayment/calculate
router.post('/calculate', protect, async (req, res, next) => {
  try {
    const balV = validatePositive(req.body.outstandingBalance, 'Outstanding balance');
    const rateV = validateNonNegative(req.body.monthlyInterestRatePercent ?? 3, 'Monthly interest rate', 15);
    const minPctV = validatePositive(req.body.minimumPaymentPercent ?? 5, 'Minimum payment percentage', 100);
    const minFloorV = validateNonNegative(req.body.minimumFloorAmount ?? 500, 'Minimum payment floor');
    const customV = validatePositive(req.body.customMonthlyPayment ?? 3000, 'Fixed monthly payment');
    const targetV = validatePositive(req.body.targetMonths ?? 12, 'Target months', 120);

    for (const v of [balV, rateV, minPctV, minFloorV, customV, targetV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const results = calculateMinimumDueComparison({
      outstandingBalance: balV.value,
      monthlyInterestRatePercent: rateV.value,
      minimumPaymentPercent: minPctV.value,
      minimumFloorAmount: minFloorV.value,
      customMonthlyPayment: customV.value,
      targetMonths: targetV.value,
    });

    await ScenarioSimulation.create({
      userId: req.user._id,
      scenarioType: 'minimum_due_trap',
      inputValues: results.assumptions,
      calculatedResults: {
        optionAMonths: results.optionAMinDue.months,
        optionAInterest: results.optionAMinDue.totalInterest,
        optionBMonths: results.optionBFixed.months,
        optionBInterest: results.optionBFixed.totalInterest,
        requiredMonthlyForTarget: results.targetPlan.requiredMonthlyPayment,
      },
      recommendations: [results.disclaimer],
    });

    return res.json({ success: true, results });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
