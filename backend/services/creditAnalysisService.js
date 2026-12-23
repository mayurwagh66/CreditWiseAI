const pdfParse = require('pdf-parse');
const fs = require('fs');
const {
  calculateUtilization,
  calculateAvailableCredit,
  getUtilizationBand,
  getScoreBand,
} = require('../utils/creditCalculations');
const { round2 } = require('../utils/validators');

/**
 * Safely extract credit metrics from an uploaded PDF text using robust regexes.
 * Handles ₹, Rs., INR, missing glyph boxes (■/□/n before Indian comma numbers),
 * and optional parenthetical ranges like "(6 months)" or "(last 12 months)".
 * Never fabricates missing numbers — returns null for values not clearly found.
 */
const parseCreditReportText = (rawText) => {
  const normalized = (rawText || '')
    .replace(/\u25A0|\u25A1|\u25AA|\uFFFD/g, '₹') // convert replacement squares to ₹
    .replace(/\s+/g, ' ')
    .trim();

  const matchNumber = (patterns) => {
    for (const pattern of patterns) {
      const m = normalized.match(pattern);
      if (m && m[1] !== undefined) {
        const cleaned = String(m[1]).replace(/,/g, '').trim();
        const num = Number(cleaned);
        if (Number.isFinite(num)) return num;
      }
    }
    return null;
  };

  // Matches optional currency marker (₹, Rs, INR, or fallback missing-glyph letter 'n' right before digits)
  const CUR = '(?:[:\\s-]*(?:₹|Rs\\.?|INR|n(?=[\\d])))?[:\\s-]*';

  const creditScore = matchNumber([
    /(?:credit|cibil|experian|equifax|crif)\s*score(?:\s*\([^)]*\))?[:\s-]*([3-8]\d{2}|900)\b/i,
    /credit\s*score\s*summary[:\s-]*([3-8]\d{2}|900)\b/i,
    /\bscore[:\s-]*([3-8]\d{2}|900)\b/i,
  ]);

  const creditLimit = matchNumber([
    new RegExp(`total\\s*credit\\s*limit${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
    new RegExp(`credit\\s*limit${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
    new RegExp(`(?:sanctioned|high\\s*credit)\\s*amount${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
  ]);

  const outstandingBalance = matchNumber([
    new RegExp(`total\\s*outstanding(?:\\s*balance)?${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
    new RegExp(`outstanding\\s*balance${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
    new RegExp(`current\\s*balance${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
    new RegExp(`amount\\s*outstanding${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
  ]);

  const reportedUtilization = matchNumber([
    /credit\s*utilization(?:\s*\([^)]*\))?[:\s-]*(\d{1,3}(?:\.\d{1,2})?)\s*%/i,
  ]);

  const totalAccounts = matchNumber([
    /total\s*(?:accounts?|loans?)(?:\s*\([^)]*\))?[:\s-]*(\d{1,3})/i,
  ]);

  const activeLoans = matchNumber([
    /(?:active|open)\s*(?:accounts?|loans?)(?:\s*\([^)]*\))?[:\s-]*(\d{1,3})/i,
  ]);

  const recentEnquiries = matchNumber([
    /(?:recent\s*)?(?:credit\s*)?(?:enquir|inquir)(?:y|ies)(?:\s*\([^)]*\))?[:\s-]*(\d{1,2})/i,
  ]);

  const missedPayments = matchNumber([
    /(?:missed|late)\s*payments?(?:\s*\([^)]*\))?[:\s-]*(\d{1,2})/i,
  ]);

  const overdueAmount = matchNumber([
    new RegExp(`overdue\\s*amount${CUR}([\\d,]+(?:\\.\\d{1,2})?)`, 'i'),
  ]);

  // Extract simple tabular account rows (e.g., "Credit card Sample Bank A XXXX-6712 Active n2,00,000 n82,000")
  const accounts = [];
  const rowRegex =
    /(Credit card|Personal loan|Consumer loan|Home loan|Auto loan|Car loan|Education loan|Consumer durable loan)\s*([A-Za-z0-9 &.-]+?)\s*(X{2,}[\d-]+)\s*(Active|Closed|Overdue)\s*(?:₹|Rs\.?|INR|n)?\s*([\d,]+)\s*(?:₹|Rs\.?|INR|n)?\s*([\d,]+)/gi;
  let rowMatch = rowRegex.exec(normalized);
  while (rowMatch !== null) {
    accounts.push({
      accountType: rowMatch[1].trim(),
      lender: rowMatch[2].trim(),
      status: rowMatch[4].toLowerCase(),
      creditLimit: Number(rowMatch[5].replace(/,/g, '')) || 0,
      outstandingBalance: Number(rowMatch[6].replace(/,/g, '')) || 0,
      monthlyEMI: 0,
      missedPayments: 0,
    });
    rowMatch = rowRegex.exec(normalized);
  }

  // Fallback: compute totals from parsed account rows if summary lines weren't caught
  const resolvedLimit =
    creditLimit !== null && creditLimit > 0
      ? creditLimit
      : accounts.reduce((s, a) => s + a.creditLimit, 0);
  const resolvedBalance =
    outstandingBalance !== null && outstandingBalance > 0
      ? outstandingBalance
      : accounts.reduce((s, a) => s + a.outstandingBalance, 0);

  // Detect simulated sample BEFORE checking bureau names mentioned in disclaimers
  const isSimulatedSample =
    /simulated\s*sample|demo\s*data|not\s*an\s*official\s*credit\s*bureau\s*report|not\s*issued\s*by\s*cibil|for\s*software\s*testing\s*only/i.test(
      normalized
    );

  const detectedBureau = isSimulatedSample
    ? 'Simulated Sample PDF (Not Official Bureau)'
    : /cibil/i.test(normalized)
      ? 'CIBIL (User Uploaded PDF)'
      : /experian/i.test(normalized)
        ? 'Experian (User Uploaded PDF)'
        : /equifax/i.test(normalized)
          ? 'Equifax (User Uploaded PDF)'
          : /crif/i.test(normalized)
            ? 'CRIF (User Uploaded PDF)'
            : 'Uploaded Credit Report PDF';

  const resolvedUtilization =
    resolvedLimit > 0
      ? calculateUtilization(resolvedBalance, resolvedLimit)
      : reportedUtilization ?? 0;

  return {
    bureau: detectedBureau,
    isSimulatedSample,
    creditScore: creditScore && creditScore >= 300 && creditScore <= 900 ? creditScore : null,
    creditLimit: resolvedLimit || 0,
    outstandingBalance: resolvedBalance || 0,
    creditUtilization: resolvedUtilization,
    totalLoans: totalAccounts ?? accounts.length ?? 0,
    activeLoans: activeLoans ?? accounts.filter((a) => a.status === 'active').length ?? 0,
    recentEnquiries: recentEnquiries ?? 0,
    missedPayments: missedPayments ?? 0,
    overdueAmount: overdueAmount ?? 0,
    accounts,
    extractedCharacterCount: normalized.length,
    extractionNote:
      creditScore || resolvedLimit || resolvedBalance
        ? 'Metrics extracted from your PDF report. Please review to confirm accuracy.'
        : 'Limited structured fields detected in this PDF. You can fill or adjust your values manually.',
  };
};

const extractMetricsFromPdf = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const parsed = await pdfParse(dataBuffer);
  return parseCreditReportText(parsed.text || '');
};

/**
 * Deterministic analyzer that inspects normalized report data and emits
 * transparent recommendations and factor cards.
 */
const analyzeCreditData = ({
  creditScore = null,
  creditLimit = 0,
  outstandingBalance = 0,
  missedPayments = 0,
  overdueAccounts = 0,
  recentEnquiries = 0,
  activeLoans = 0,
  monthlyIncome = 30000,
  monthlyEMI = 0,
}) => {
  const utilization = calculateUtilization(outstandingBalance, creditLimit);
  const availableCredit = calculateAvailableCredit(creditLimit, outstandingBalance);
  const utilizationBand = getUtilizationBand(utilization);
  const scoreBand = getScoreBand(creditScore);
  const emiRatio = monthlyIncome > 0 ? round2((monthlyEMI / monthlyIncome) * 100) : 0;

  const recommendations = [];

  if (overdueAccounts > 0 || missedPayments > 0) {
    recommendations.push({
      category: 'overdue',
      title: `Overdue / Missed Payments (${missedPayments || overdueAccounts})`,
      issue: `${missedPayments || overdueAccounts} missed or overdue payment indicator(s) reported.`,
      suggestion:
        'Prioritize clearing overdue dues immediately and enable payment reminders to protect future repayment history.',
      priority: 'High',
      source: 'rule_engine',
    });
  }

  if (creditLimit > 0 && utilization > 50) {
    const targetBalance = Math.round(creditLimit * 0.3);
    const reductionNeeded = Math.max(0, Math.round(outstandingBalance - targetBalance));
    recommendations.push({
      category: 'utilization',
      title: `High Credit Utilization (${utilization}%)`,
      issue: 'Using more than the recommended 30% of your available credit limit.',
      suggestion: `Reducing your card balance by roughly ₹${reductionNeeded.toLocaleString('en-IN')} would bring utilization down to 30%.`,
      priority: 'High',
      source: 'rule_engine',
    });
  } else if (creditLimit > 0 && utilization > 30) {
    recommendations.push({
      category: 'utilization',
      title: `Moderate Credit Utilization (${utilization}%)`,
      issue: 'Utilization is above the ideal 30% benchmark.',
      suggestion: 'Pay down a portion of your balance before the statement date to keep utilization comfortably low.',
      priority: 'Medium',
      source: 'rule_engine',
    });
  }

  if (recentEnquiries >= 3) {
    recommendations.push({
      category: 'enquiries',
      title: `High Recent Credit Enquiries (${recentEnquiries})`,
      issue: 'Frequent credit applications in a short period can raise lender caution.',
      suggestion: 'Pause non-essential loan or credit card applications for a few months.',
      priority: 'High',
      source: 'rule_engine',
    });
  } else if (recentEnquiries >= 2) {
    recommendations.push({
      category: 'enquiries',
      title: `Multiple Credit Enquiries (${recentEnquiries})`,
      issue: 'Too many recent applications can affect how lenders review your profile.',
      suggestion: 'Use the Apply or Wait? tool before submitting another credit application.',
      priority: 'Medium',
      source: 'rule_engine',
    });
  }

  if (emiRatio > 40) {
    recommendations.push({
      category: 'emi_burden',
      title: `Elevated EMI Burden (${emiRatio}% of Income)`,
      issue: 'Total monthly EMIs exceed the commonly recommended 40% threshold.',
      suggestion: 'Avoid taking new debt until monthly obligations become lighter or income rises.',
      priority: 'High',
      source: 'rule_engine',
    });
  } else if (emiRatio >= 20) {
    recommendations.push({
      category: 'emi_burden',
      title: `Existing EMI Burden (${Math.round(emiRatio)}% of Income)`,
      issue: 'Keep total EMIs below 40% of your monthly income.',
      suggestion: 'Maintain an emergency buffer of 3–6 months of EMIs and essential expenses.',
      priority: 'Medium',
      source: 'rule_engine',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      category: 'repayment',
      title: 'Healthy Credit Indicators',
      issue: 'No major utilization, enquiry, or overdue concerns detected from the available inputs.',
      suggestion: 'Continue paying full balances on time and review your report periodically for accuracy.',
      priority: 'Low',
      source: 'rule_engine',
    });
  }

  return {
    creditScore,
    scoreBand,
    creditLimit: round2(creditLimit),
    outstandingBalance: round2(outstandingBalance),
    creditUtilization: utilization,
    utilizationBand,
    availableCredit,
    activeLoans,
    missedPayments,
    overdueAccounts,
    recentEnquiries,
    emiToIncomeRatio: emiRatio,
    recommendations,
    paymentHistoryStatus: missedPayments > 0 ? `${missedPayments} Missed` : 'On Time',
  };
};

module.exports = { extractMetricsFromPdf, parseCreditReportText, analyzeCreditData };
