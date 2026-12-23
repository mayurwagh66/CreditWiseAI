const express = require('express');
const ScenarioSimulation = require('../models/ScenarioSimulation');
const { protect } = require('../middleware/authMiddleware');
const { evaluateLoanReadiness } = require('../services/loanReadinessService');
const { calculateEMI } = require('../utils/emiCalculator');
const { validatePositive, validateNonNegative } = require('../utils/validators');

const router = express.Router();

// POST /api/loan-readiness/evaluate
router.post('/evaluate', protect, async (req, res, next) => {
  try {
    const loanV = validatePositive(req.body.loanAmount, 'Desired loan amount');
    const incV = validatePositive(req.body.monthlyIncome, 'Monthly income');
    const emiV = validateNonNegative(req.body.existingEMI || 0, 'Existing monthly EMI');
    const utilV = validateNonNegative(req.body.creditUtilization || 0, 'Credit utilization', 200);
    const enqV = validateNonNegative(req.body.recentEnquiries || 0, 'Recent enquiries', 50);
    const rateV = validateNonNegative(req.body.interestRatePercent ?? 10, 'Interest rate', 60);
    const tenV = validatePositive(req.body.tenureMonths ?? 60, 'Loan tenure (months)', 480);

    for (const v of [loanV, incV, emiV, utilV, enqV, rateV, tenV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const results = evaluateLoanReadiness({
      loanAmount: loanV.value,
      loanType: req.body.loanType || 'Car Loan',
      monthlyIncome: incV.value,
      existingEMI: emiV.value,
      creditUtilization: utilV.value,
      recentEnquiries: enqV.value,
      hasOverduePayments: Boolean(req.body.hasOverduePayments),
      interestRatePercent: rateV.value,
      tenureMonths: tenV.value,
    });

    await ScenarioSimulation.create({
      userId: req.user._id,
      scenarioType: 'loan_readiness',
      inputValues: {
        loanAmount: loanV.value,
        loanType: req.body.loanType || 'Car Loan',
        monthlyIncome: incV.value,
        existingEMI: emiV.value,
        creditUtilization: utilV.value,
        recentEnquiries: enqV.value,
        hasOverduePayments: Boolean(req.body.hasOverduePayments),
        interestRatePercent: rateV.value,
        tenureMonths: tenV.value,
      },
      calculatedResults: {
        verdict: results.verdict,
        newEMI: results.newLoanEMI.monthlyEMI,
        totalEMIRatio: results.totalEMIRatio,
      },
      recommendations: results.nextActions,
    });

    return res.json({ success: true, results });
  } catch (error) {
    return next(error);
  }
});

// POST /api/loan-readiness/emi-simulation
router.post('/emi-simulation', protect, async (req, res, next) => {
  try {
    const loanV = validatePositive(req.body.loanAmount, 'Loan amount');
    const rateV = validateNonNegative(req.body.interestRatePercent ?? 9.5, 'Interest rate', 60);
    const tenV = validatePositive(req.body.tenureMonths ?? 60, 'Loan tenure (months)', 480);

    for (const v of [loanV, rateV, tenV]) {
      if (!v.valid) return res.status(400).json({ success: false, message: v.error });
    }

    const emi = calculateEMI(loanV.value, rateV.value, tenV.value);
    return res.json({ success: true, emi });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
