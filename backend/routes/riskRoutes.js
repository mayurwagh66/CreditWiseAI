const express = require('express');
const ScenarioSimulation = require('../models/ScenarioSimulation');
const FinancialAssessment = require('../models/FinancialAssessment');
const EMI = require('../models/EMI');
const { protect } = require('../middleware/authMiddleware');
const { simulateFinancialRisk, SCENARIO_META } = require('../services/riskSimulationService');
const { validateNonNegative } = require('../utils/validators');

const router = express.Router();

// POST /api/risk/simulate
router.post('/simulate', protect, async (req, res, next) => {
  try {
    const incV = validateNonNegative(req.body.monthlyIncome, 'Monthly income');
    const emiV = validateNonNegative(req.body.monthlyEMI || 0, 'Monthly EMI');
    const expV = validateNonNegative(req.body.essentialExpenses || 0, 'Essential expenses');
    const othV = validateNonNegative(req.body.otherObligations || 0, 'Other obligations');
    const savV = validateNonNegative(req.body.savings || 0, 'Savings buffer');
    const shockV = validateNonNegative(req.body.shockAmount || 0, 'Scenario shock amount');

    for (const v of [incV, emiV, expV, othV, savV, shockV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const scenarioType = SCENARIO_META[req.body.scenarioType] ? req.body.scenarioType : 'income_decrease';
    const shockMonths = Math.max(1, Math.min(24, Number(req.body.shockMonths) || 1));

    const results = simulateFinancialRisk({
      monthlyIncome: incV.value,
      monthlyEMI: emiV.value,
      essentialExpenses: expV.value,
      otherObligations: othV.value,
      savings: savV.value,
      scenarioType,
      shockAmount: shockV.value,
      shockMonths,
    });

    await ScenarioSimulation.create({
      userId: req.user._id,
      scenarioType,
      inputValues: {
        monthlyIncome: incV.value,
        monthlyEMI: emiV.value,
        essentialExpenses: expV.value,
        otherObligations: othV.value,
        savings: savV.value,
        shockAmount: shockV.value,
        shockMonths,
      },
      calculatedResults: results,
      recommendations: results.recommendations,
    });

    return res.json({ success: true, results });
  } catch (error) {
    return next(error);
  }
});

// GET /api/risk/summary
router.get('/summary', protect, async (req, res, next) => {
  try {
    const [latestAssessment, recentSims, upcomingEmis] = await Promise.all([
      FinancialAssessment.findOne({ userId: req.user._id }).sort({ createdAt: -1 }),
      ScenarioSimulation.find({
        userId: req.user._id,
        scenarioType: { $in: Object.keys(SCENARIO_META) },
      })
        .sort({ createdAt: -1 })
        .limit(6),
      EMI.find({ userId: req.user._id, status: { $in: ['pending', 'overdue'] } })
        .sort({ dueDate: 1 })
        .limit(5),
    ]);

    return res.json({
      success: true,
      defaults: {
        monthlyIncome: latestAssessment?.monthlyIncome ?? 30000,
        monthlyEMI:
          upcomingEmis.reduce((sum, e) => sum + (e.amount || 0), 0) || latestAssessment?.existingEMI || 8000,
        essentialExpenses: latestAssessment?.monthlyExpenses ?? 12000,
        otherObligations: 0,
        savings: latestAssessment?.savings ?? 40000,
      },
      upcomingEmis,
      recentSimulations: recentSims,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
