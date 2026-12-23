/**
 * Simulated Credit Bureau API
 * Clearly labeled as SIMULATED_DEMO data — never presented as a real CIBIL,
 * Experian, Equifax, or CRIF report. Designed so an authorized bureau adapter
 * can replace this service cleanly later.
 */
const DEMO_REPORTS = {
  '101': {
    id: '101',
    reportType: 'SIMULATED_DEMO',
    bureau: 'CreditWise Simulated Demo Bureau',
    creditScore: 720,
    scoreChangeLastMonth: 18,
    scoreHistory: [
      { month: 'Jul', score: 702 },
      { month: 'Aug', score: 700 },
      { month: 'Sep', score: 704 },
      { month: 'Oct', score: 708 },
      { month: 'Nov', score: 713 },
      { month: 'Dec', score: 720 },
    ],
    creditLimit: 50000,
    outstandingBalance: 30000,
    creditUtilization: 60,
    totalLoans: 2,
    activeLoans: 1,
    missedPayments: 0,
    overdueAccounts: 0,
    recentEnquiries: 2,
    paymentHistory: {
      onTimePercentage: 100,
      statusLabel: 'On Time',
      monthlyHistory: [
        { month: 'Jul', status: 'on_time' },
        { month: 'Aug', status: 'on_time' },
        { month: 'Sep', status: 'on_time' },
        { month: 'Oct', status: 'on_time' },
        { month: 'Nov', status: 'on_time' },
        { month: 'Dec', status: 'on_time' },
      ],
    },
    accounts: [
      {
        accountType: 'Credit Card',
        lender: 'Demo Horizon Bank',
        status: 'active',
        creditLimit: 50000,
        outstandingBalance: 30000,
        monthlyEMI: 0,
        missedPayments: 0,
        openedDate: '2023-04-12',
      },
      {
        accountType: 'Personal Loan',
        lender: 'Demo Metro Finance',
        status: 'active',
        creditLimit: 200000,
        outstandingBalance: 112000,
        monthlyEMI: 8000,
        missedPayments: 0,
        openedDate: '2024-02-01',
      },
      {
        accountType: 'Consumer Durable Loan',
        lender: 'Demo Retail Credit',
        status: 'closed',
        creditLimit: 35000,
        outstandingBalance: 0,
        monthlyEMI: 0,
        missedPayments: 0,
        openedDate: '2022-06-15',
      },
    ],
  },
  '102': {
    id: '102',
    reportType: 'SIMULATED_DEMO',
    bureau: 'CreditWise Simulated Demo Bureau',
    creditScore: 668,
    scoreChangeLastMonth: -9,
    scoreHistory: [
      { month: 'Jul', score: 695 },
      { month: 'Aug', score: 690 },
      { month: 'Sep', score: 682 },
      { month: 'Oct', score: 678 },
      { month: 'Nov', score: 677 },
      { month: 'Dec', score: 668 },
    ],
    creditLimit: 80000,
    outstandingBalance: 58400,
    creditUtilization: 73,
    totalLoans: 3,
    activeLoans: 2,
    missedPayments: 1,
    overdueAccounts: 1,
    recentEnquiries: 4,
    paymentHistory: {
      onTimePercentage: 83,
      statusLabel: '1 Missed',
      monthlyHistory: [
        { month: 'Jul', status: 'on_time' },
        { month: 'Aug', status: 'on_time' },
        { month: 'Sep', status: 'late' },
        { month: 'Oct', status: 'on_time' },
        { month: 'Nov', status: 'missed' },
        { month: 'Dec', status: 'on_time' },
      ],
    },
    accounts: [
      {
        accountType: 'Credit Card',
        lender: 'Demo City Card',
        status: 'overdue',
        creditLimit: 80000,
        outstandingBalance: 58400,
        monthlyEMI: 0,
        missedPayments: 1,
        openedDate: '2022-11-10',
      },
      {
        accountType: 'Auto Loan',
        lender: 'Demo Drive Finserv',
        status: 'active',
        creditLimit: 450000,
        outstandingBalance: 290000,
        monthlyEMI: 9500,
        missedPayments: 0,
        openedDate: '2023-08-20',
      },
      {
        accountType: 'Personal Loan',
        lender: 'Demo Fast Lend',
        status: 'active',
        creditLimit: 120000,
        outstandingBalance: 76000,
        monthlyEMI: 4200,
        missedPayments: 0,
        openedDate: '2025-01-05',
      },
    ],
  },
};

const getDummyCreditReport = (id = '101') => {
  const report = DEMO_REPORTS[String(id)] || DEMO_REPORTS['101'];
  return JSON.parse(JSON.stringify(report));
};

const listDemoReportProfiles = () => [
  {
    id: '101',
    label: 'Balanced Profile (Score 720, 60% Utilization)',
    creditScore: 720,
    creditUtilization: 60,
    reportType: 'SIMULATED_DEMO',
  },
  {
    id: '102',
    label: 'Stressed Profile (Score 668, 73% Utilization, 1 Missed)',
    creditScore: 668,
    creditUtilization: 73,
    reportType: 'SIMULATED_DEMO',
  },
];

module.exports = { getDummyCreditReport, listDemoReportProfiles };
