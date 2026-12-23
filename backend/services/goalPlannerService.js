const GOAL_TEMPLATES = {
  personal_loan: {
    title: 'Prepare for a Personal Loan',
    description: 'Lower existing card balances, pause new enquiries, and verify EMI comfort before applying.',
    defaultMonths: 4,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Audit Cash Flow & Debt',
        tasks: [
          'Review credit report for accuracy and overdue flags',
          'Calculate realistic loan amount and affordable EMI',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Lower Credit Utilization',
        tasks: [
          'Pay down high-interest card balances below 30%',
          'Set up reminders for every monthly due date',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Stabilize',
        title: 'Pause New Applications',
        tasks: [
          'Avoid multiple loan enquiries simultaneously',
          'Keep 100% on-time repayment streak',
        ],
      },
      {
        id: 'm4',
        monthLabel: 'Month 4',
        phase: 'Apply',
        title: 'Check Readiness & Compare Rates',
        tasks: [
          'Run Apply or Wait? checker before submitting',
          'Compare lender APR, fees, and prepayment clauses',
        ],
      },
    ],
  },
  credit_card_upgrade: {
    title: 'Prepare for a Credit Card Upgrade',
    description: 'Strengthen repayment consistency and lower utilization to qualify for better card terms.',
    defaultMonths: 3,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Review Current Card Usage',
        tasks: [
          'Check current card limit, statement date, and utilization',
          'Ensure zero overdue or late fees',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Maintain Low Utilization',
        tasks: [
          'Keep statement utilization below 30%',
          'Pay full statement balance rather than minimum due',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Apply',
        title: 'Compare Options Selectively',
        tasks: [
          'Check annual fees vs actual spending benefits',
          'Avoid applying for multiple cards at once',
        ],
      },
    ],
  },
  home_loan: {
    title: 'Get ready for a Home Loan',
    description: 'Build strong repayment discipline, reduce credit utilization, and plan comfortable EMI affordability.',
    defaultMonths: 6,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Audit Credit Profile & Debt',
        tasks: [
          'Review latest credit report for errors or unfamiliar accounts',
          'Identify and clear any overdue payments',
          'List all existing EMIs and card balances',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Lower Credit Utilization',
        tasks: [
          'Target bringing credit card utilization below 30%',
          'Set up EMI & credit card payment reminders',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Improve',
        title: 'Maintain Payment Discipline',
        tasks: [
          'Pay all bills in full and on time this month',
          'Run the Risk Early Warning check for EMI affordability',
        ],
      },
      {
        id: 'm4',
        monthLabel: 'Month 4',
        phase: 'Stabilize',
        title: 'Protect Your Profile & Buffer',
        tasks: [
          'Avoid unnecessary new credit card or loan applications',
          'Build an emergency cash buffer covering 3+ months of expenses',
        ],
      },
      {
        id: 'm5',
        monthLabel: 'Month 5',
        phase: 'Stabilize',
        title: 'Organize Documents & Budget',
        tasks: [
          'Reassess total monthly obligations against expected home loan EMI',
          'Organize income slips, bank statements, and tax documents',
        ],
      },
      {
        id: 'm6',
        monthLabel: 'Month 6',
        phase: 'Apply',
        title: 'Final Readiness Check',
        tasks: [
          'Review updated credit report and utilization',
          'Run Apply or Wait? checker before approaching lenders',
        ],
      },
    ],
  },
  car_loan: {
    title: 'Prepare for a Car Loan',
    description: 'Plan down payment savings and keep your total EMI burden within a comfortable range.',
    defaultMonths: 4,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Budget & Down Payment Goal',
        tasks: [
          'Estimate realistic loan amount and comfortable monthly EMI',
          'Review existing credit utilization and active loans',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Trim Debt & Boost Savings',
        tasks: [
          'Reduce revolving credit card balances below 30%',
          'Save consistently toward your down payment buffer',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Stabilize',
        title: 'Pause New Applications',
        tasks: [
          'Avoid extra credit enquiries before your car loan',
          'Keep 100% on-time payment streak',
        ],
      },
      {
        id: 'm4',
        monthLabel: 'Month 4',
        phase: 'Apply',
        title: 'Compare Terms & Apply Wisely',
        tasks: [
          'Use the Loan EMI Simulator to compare tenure options',
          'Run Apply or Wait? readiness evaluation',
        ],
      },
    ],
  },
  reduce_utilization: {
    title: 'Reduce Credit Utilization Below 30%',
    description: 'Structured repayment roadmap to cut high revolving balances and save on interest.',
    defaultMonths: 3,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Freeze Extra Spends & Plan Paydown',
        tasks: [
          'Calculate current utilization using the Credit Analyzer',
          'Run Minimum Due Trap Calculator to pick a fixed monthly payoff amount',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Execute Mid-Cycle Repayment',
        tasks: [
          'Make your planned repayment above the minimum due',
          'Track remaining balance toward the 30% limit milestone',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Apply',
        title: 'Lock In Low Utilization Habit',
        tasks: [
          'Confirm updated utilization sits comfortably below 30%',
          'Enable autopay reminders for full statement balances',
        ],
      },
    ],
  },
  build_habits: {
    title: 'Build Responsible Credit Habits',
    description: 'Establish repeatable monthly routines for timely payments, cash-flow tracking, and low debt.',
    defaultMonths: 3,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Set Up Tracking',
        tasks: [
          'Add all recurring EMIs and card dates to EMI Reminders',
          'Complete a personal monthly cash-flow assessment',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Build Buffer & On-Time Streak',
        tasks: [
          'Pay every scheduled bill before its due date',
          'Review one weekly credit education lesson',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Stabilize',
        title: 'Reassess Financial Health',
        tasks: [
          'Simulate a minor emergency in Risk Early Warning',
          'Review your 90-day progress summary',
        ],
      },
    ],
  },
  first_credit_card: {
    title: 'Prepare for Your First Credit Card',
    description: 'Beginner-friendly checklist to build strong financial habits before getting your first card.',
    defaultMonths: 3,
    milestones: [
      {
        id: 'm1',
        monthLabel: 'Month 1',
        phase: 'Plan',
        title: 'Learn Credit Basics',
        tasks: [
          'Complete the First Credit Path beginner lessons',
          'Understand billing cycles, minimum due vs total due, and interest',
        ],
      },
      {
        id: 'm2',
        monthLabel: 'Month 2',
        phase: 'Improve',
        title: 'Build Income & Expense Stability',
        tasks: [
          'Complete the Financial Readiness Assessment',
          'Keep at least 2–3 months of essential expenses saved',
        ],
      },
      {
        id: 'm3',
        monthLabel: 'Month 3',
        phase: 'Apply',
        title: 'Choose Wisely & Start Small',
        tasks: [
          'Compare low-fee or secured starter cards',
          'Commit to keeping usage under 30% and paying in full monthly',
        ],
      },
    ],
  },
};

const buildGoalFromTemplate = (goalType, targetDate, customTitle, targetAmount = 0) => {
  const tpl = GOAL_TEMPLATES[goalType] || GOAL_TEMPLATES.home_loan;
  const milestones = tpl.milestones.map((m) => ({
    id: m.id,
    monthLabel: m.monthLabel,
    phase: m.phase,
    title: m.title,
    tasks: m.tasks.map((label, idx) => ({
      taskId: `${m.id}-t${idx + 1}`,
      label,
      completed: false,
      completedAt: null,
    })),
  }));

  return {
    goalType,
    title: customTitle && customTitle.trim() ? customTitle.trim() : tpl.title,
    description: tpl.description,
    targetAmount: Number(targetAmount) || 0,
    targetDate: targetDate ? new Date(targetDate) : new Date(Date.now() + tpl.defaultMonths * 30 * 86400000),
    milestones,
    completedTasks: [],
    progress: 0,
    status: 'active',
  };
};

const getDefaultChallengeTasks = () => [
  // First 30 Days
  { taskId: 'c1', phase: '30_days', dayLabel: 'Days 1–5', title: 'Review latest credit report', description: 'Check balances, open accounts, and verify there are no unfamiliar entries.', badge: 'Report Reader', completed: false },
  { taskId: 'c2', phase: '30_days', dayLabel: 'Days 6–12', title: 'Set up EMI & card payment reminders', description: 'Log every due date so you never risk an accidental late payment.', badge: 'Reminder Pro', completed: false },
  { taskId: 'c3', phase: '30_days', dayLabel: 'Days 13–20', title: 'Calculate your real cash-flow buffer', description: 'Run a financial assessment to see how much remains after EMIs and essentials.', badge: 'Budget Mapper', completed: false },
  { taskId: 'c4', phase: '30_days', dayLabel: 'Days 21–30', title: 'Identify top credit pressure points', description: 'Pinpoint high utilization cards, overdue dues, or frequent enquiries.', badge: '30-Day Starter', completed: false },
  // Next 60 Days
  { taskId: 'c5', phase: '60_days', dayLabel: 'Days 31–40', title: 'Reduce credit utilization below 50%', description: 'Direct extra cash toward high-utilization revolving card balances.', badge: 'Balance Cutter', completed: false },
  { taskId: 'c6', phase: '60_days', dayLabel: 'Days 41–50', title: 'Avoid new credit applications', description: 'Pause non-essential loan or card enquiries while strengthening your profile.', badge: 'Enquiry Guard', completed: false },
  { taskId: 'c7', phase: '60_days', dayLabel: 'Days 51–60', title: 'Pay more than minimum due', description: 'Use the Minimum Due Trap Calculator to pick a faster payoff plan.', badge: '60-Day Builder', completed: false },
  // Next 90 Days
  { taskId: 'c8', phase: '90_days', dayLabel: 'Days 61–75', title: 'Test a life-event stress scenario', description: 'Run the Risk Early Warning Simulator to check your emergency cushion.', badge: 'Risk Ready', completed: false },
  { taskId: 'c9', phase: '90_days', dayLabel: 'Days 76–85', title: 'Maintain 100% on-time repayment streak', description: 'Confirm every scheduled payment is marked paid after user confirmation.', badge: 'Streak Keeper', completed: false },
  { taskId: 'c10', phase: '90_days', dayLabel: 'Days 86–90', title: 'Reassess credit health & next goal', description: 'Review updated indicators and set your next 6-month financial goal.', badge: '90-Day Finisher', completed: false },
];

module.exports = {
  GOAL_TEMPLATES,
  buildGoalFromTemplate,
  getDefaultChallengeTasks,
};
