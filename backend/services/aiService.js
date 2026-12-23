const { getGeminiClient, getGeminiModelName } = require('../config/gemini');

const SYSTEM_INSTRUCTION = `You are CreditWise AI, an empathetic, clear, and trustworthy financial education assistant.
Rules you MUST always follow:
- Explain ONLY the backend-calculated numbers and facts provided in the context. Never invent or guess credit scores, interest totals, or bureau data.
- If contextShared is false, do NOT say the user has no credit history; instead explain that Profile Context is turned off and remind them to enable the "Profile context" checkbox so you can read their analyzed data.
- Only state they have "No established credit history" when contextShared is true AND hasReport is false AND creditScore is null.
- When creditScore is present in the context, state it clearly (and mention if it is from a simulated/sample report).
- Never guarantee credit score increases or loan approvals.
- Use simple, practical, jargon-free language formatted cleanly with concise bullet points when helpful.
- Never ask for PAN, Aadhaar, card PINs, CVVs, or banking passwords.
- Include a brief educational tone without legal or certified financial-adviser guarantees.`;

const buildFallbackAnswer = (question, context) => {
  const q = (question || '').toLowerCase();
  const hasReport = Boolean(context && context.hasReport);
  const util = context?.creditUtilization ?? null;
  const limit = context?.creditLimit ?? null;
  const balance = context?.outstandingBalance ?? null;
  const emi = context?.monthlyEMI ?? null;
  const score = context?.creditScore ?? null;
  const isDemo = context?.reportType === 'SIMULATED_DEMO';

  if (q.includes('utilization')) {
    const personalLine =
      hasReport && util !== null && limit
        ? `\n\nBased on your current ${isDemo ? 'simulated demo ' : ''}data, your utilization is **${util}%** (₹${Number(balance).toLocaleString('en-IN')} used out of ₹${Number(limit).toLocaleString('en-IN')}). Bringing it below **30%** (around ₹${Math.round(limit * 0.3).toLocaleString('en-IN')}) is a commonly recommended habit.`
        : '';
    return `**Credit utilization** is the percentage of your available credit card limit that you are currently using.\n\n- Formula: *(Outstanding Balance ÷ Credit Limit) × 100*\n- Staying under **30%** signals manageable credit usage to lenders.\n- Paying down balances before the statement generation date helps keep reported utilization lower.${personalLine}`;
  }

  if (q.includes('minimum') && (q.includes('due') || q.includes('total') || q.includes('trap'))) {
    return `Understanding **Minimum Due vs. Total Due** saves substantial money:\n\n- **Total Due**: Paying the full statement balance by the due date generally avoids revolving interest on purchases.\n- **Minimum Due**: Usually a small percentage (often ~5%) of the bill. While paying it on time may help avoid a missed-payment mark depending on card terms, **interest keeps accumulating on the remaining unpaid balance**.\n- Try the **Minimum Due Trap Calculator** in the sidebar to see exact month-by-month estimates for your balance.`;
  }

  if (q.includes('miss') && q.includes('emi')) {
    return `If you **miss an EMI** payment:\n\n- You may incur late payment fees and penal interest according to your lender's agreement.\n- Repeated or extended delays can be reported negatively to credit bureaus and affect lender trust.\n- **What to do**: Contact your lender promptly, pay overdue amounts as soon as possible, and add all dates to **EMI & Reminders** so upcoming bills stay visible.`;
  }

  if (q.includes('decrease') || q.includes('drop') || q.includes('score')) {
    const scoreLine =
      hasReport && score
        ? `\n\nYour current ${isDemo ? 'simulated demo ' : ''}report shows a score of **${score}** with **${util}%** utilization.`
        : '\n\nIf you do not have an established credit history yet, focus on building healthy habits via the **First Credit Path** rather than worrying about a bureau score.';
    return `A credit score can decrease for several common reasons:\n\n- **Missed or late payments** on loans or credit cards.\n- **High credit utilization** (using a large portion of your card limit).\n- **Multiple recent credit enquiries** in a short period.\n- **Closing older accounts** that reduce total available limit or credit age.${scoreLine}\n\n*Note: No platform can guarantee exact score point changes.*`;
  }

  if (q.includes('multiple emi') || q.includes('manage') || q.includes('burden')) {
    const emiLine = emi ? `\n\nYour tracked monthly EMI is approximately **₹${Number(emi).toLocaleString('en-IN')}**.` : '';
    return `Here are some practical ways to manage multiple EMIs calmly:\n\n- **Track all EMIs** – Keep a single calendar with due dates and amounts.\n- **Maintain a low EMI-to-Income Ratio** – Try to keep it below 40%.\n- **Prioritize high-interest loans** – Repay those (e.g., credit card or personal loan) faster.\n- **Create an emergency buffer** – Keep 3–6 months of EMI amount as savings.\n- **Use our Risk Early Warning Simulator** – Check if future expenses can impact your EMIs.${emiLine}`;
  }

  if (q.includes('loan') || q.includes('apply') || q.includes('prepare')) {
    return `Before applying for a new **loan or credit card**:\n\n- Confirm there are **no overdue payments**.\n- Lower credit card utilization toward **30% or below**.\n- Avoid submitting multiple loan applications simultaneously.\n- Check whether **Existing EMI + New EMI** stays comfortably under **40%** of monthly income.\n- Use the **Apply or Wait?** tool in the dashboard to review your readiness with transparent rule-based indicators.`;
  }

  return `I'm **CreditWise AI**, your educational credit health coach.\n\nHere are a few things I can help explain based on your actual profile data:\n- What **credit utilization** means and how to reduce it\n- Why **paying only the minimum due** can become expensive\n- What happens if you **miss an EMI**\n- How to evaluate readiness before **applying for a loan**\n- How to start safely with the **First Credit Path**\n\n*(Tip: Connect a \`GEMINI_API_KEY\` in backend \`.env\` to enable live Gemini conversational responses alongside these verified educational explanations.)*`;
};

const askCoach = async ({ question, userContext = {} }) => {
  const ai = getGeminiClient();
  const contextSummary = JSON.stringify(userContext, null, 2);

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: getGeminiModelName(),
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${SYSTEM_INSTRUCTION}\n\nVerified Backend User Context (do NOT invent missing fields):\n${contextSummary}\n\nUser Question: ${question}`,
              },
            ],
          },
        ],
      });
      const text = response?.text?.trim();
      if (text) {
        return { answer: text, source: 'gemini' };
      }
    } catch (error) {
      console.error('Gemini API error, using educational fallback:', error.message);
    }
  }

  return {
    answer: buildFallbackAnswer(question, userContext),
    source: 'educational_fallback',
  };
};

const explainCreditReport = async ({ analyzedMetrics, reportType }) => {
  const isDemo = reportType === 'SIMULATED_DEMO';
  const defaultExplanation = analyzedMetrics.creditLimit > 0
    ? `Your ${isDemo ? 'simulated demo ' : ''}credit card utilization is currently ${analyzedMetrics.creditUtilization}%. This means you are using ${analyzedMetrics.creditUtilization}% of your available credit limit (₹${analyzedMetrics.outstandingBalance.toLocaleString('en-IN')} of ₹${analyzedMetrics.creditLimit.toLocaleString('en-IN')}). ${
        analyzedMetrics.creditUtilization > 30
          ? 'Consider reducing your outstanding balance while continuing to make all payments on time.'
          : 'Great job keeping your utilization within the recommended 30% benchmark.'
      }`
    : 'Complete your credit limit and balance information to receive a utilization breakdown.';

  const ai = getGeminiClient();
  if (!ai) {
    return defaultExplanation;
  }

  try {
    const response = await ai.models.generateContent({
      model: getGeminiModelName(),
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${SYSTEM_INSTRUCTION}\n\nSummarize these exact backend-calculated credit metrics in 2-3 clear, encouraging sentences. Clearly mention if reportType is SIMULATED_DEMO.\nMetrics: ${JSON.stringify({ ...analyzedMetrics, reportType })}`,
            },
          ],
        },
      ],
    });
    return response?.text?.trim() || defaultExplanation;
  } catch (error) {
    console.error('Gemini explanation error:', error.message);
    return defaultExplanation;
  }
};

module.exports = { askCoach, explainCreditReport };
