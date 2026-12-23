import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Info,
  Wallet,
  Coins,
  Database,
  CalendarClock,
  Activity,
  Search,
  CreditCard,
  Layers,
  Percent,
  ShieldCheck,
  Target,
  CheckCircle2,
  Circle,
  ArrowRight,
  Zap,
  Calculator,
  TrendingUp,
  Gauge,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { CreditScoreGauge, HealthRing } from '../components/CreditGauge';
import { GoalHouse, RobotAvatar } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, getFirstName, getGreeting } from '../utils/formatters';

const DEFAULT_TREND = [
  { month: 'Jul', score: 702 },
  { month: 'Aug', score: 700 },
  { month: 'Sep', score: 704 },
  { month: 'Oct', score: 708 },
  { month: 'Nov', score: 713 },
  { month: 'Dec', score: 720 },
];

const QUICK_TOOLS = [
  {
    title: 'Minimum Due Trap Calculator',
    desc: 'See the real cost of paying only the minimum.',
    to: '/minimum-due',
    icon: Calculator,
    bg: 'bg-[#eef0fc] hover:bg-[#e5e8fa]',
    iconBg: 'bg-indigo-100 text-iris-600',
  },
  {
    title: 'Apply or Wait?',
    desc: "Check if it's the right time to apply for a loan or credit card.",
    to: '/apply-or-wait',
    icon: ShieldCheck,
    bg: 'bg-[#e8f6f1] hover:bg-[#dcf1ea]',
    iconBg: 'bg-emerald-100 text-emerald-700',
  },
  {
    title: 'Life Event Simulator',
    desc: 'Simulate salary change, medical expense or a new loan and check impact.',
    to: '/risk-warning',
    icon: TrendingUp,
    bg: 'bg-[#f8edf6] hover:bg-[#f2e2ef]',
    iconBg: 'bg-pink-100 text-pink-700',
  },
  {
    title: 'What-If Simulator',
    desc: 'See how reducing debt or utilization can improve your credit health.',
    to: '/simulator',
    icon: Gauge,
    bg: 'bg-[#e9f3fe] hover:bg-[#ddebfd]',
    iconBg: 'bg-sky-100 text-sky-700',
  },
  {
    title: 'EMI & Payment Reminders',
    desc: 'Track EMIs and card dues with smart email alerts.',
    to: '/emi-reminders',
    icon: CalendarClock,
    bg: 'bg-[#fbf2eb] hover:bg-[#f7e8dc]',
    iconBg: 'bg-amber-100 text-amber-700',
  },
];

export const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDemo, setLoadingDemo] = useState(false);

  const loadDashboard = async () => {
    try {
      const res = await api.get('/credit/dashboard');
      setData(res.data.data);
    } catch {
      showToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleQuickLoadDemo = async () => {
    setLoadingDemo(true);
    try {
      await api.post('/credit/load-demo', { profileId: '101', userConsented: true });
      await api.post('/goals', { goalType: 'home_loan' });
      await api.post('/emi', {
        paymentName: 'Personal Loan EMI (Demo)',
        category: 'personal_loan',
        amount: 8000,
        dueDate: new Date(Date.now() + 8 * 86400000).toISOString(),
        lender: 'Demo Metro Finance',
      });
      showToast('Simulated demo credit profile loaded!');
      await loadDashboard();
    } catch {
      showToast('Could not load demo profile.', 'error');
    } finally {
      setLoadingDemo(false);
    }
  };

  const toggleChallengeTask = async (challengeId, taskId, completed) => {
    try {
      await api.patch(`/challenges/${challengeId}/progress`, { taskId, completed });
      await loadDashboard();
    } catch {
      showToast('Failed to update task.', 'error');
    }
  };

  const kpis = data?.kpis || {};
  const hasReport = Boolean(data?.hasReport);
  const isDemo = kpis.reportType === 'SIMULATED_DEMO';
  const hasTrendHistory = (data?.report?.scoreHistory?.length || 0) >= 2;
  const scoreHistory = hasTrendHistory ? data.report.scoreHistory : [];
  const scoreLabel =
    kpis.creditScore === null
      ? 'No History'
      : kpis.creditScore >= 750
        ? 'Excellent'
        : kpis.creditScore >= 700
          ? 'Good'
          : kpis.creditScore >= 650
            ? 'Fair'
            : 'Needs Work';

  const util = Number(kpis.creditUtilization || 0);
  const utilDisplay = Number.isInteger(util) ? `${util}%` : `${util.toFixed(1)}%`;
  const utilBadge =
    util > 50
      ? { label: 'High', cls: 'bg-rose-100 text-rose-600', bar: 'bg-orange-500' }
      : util > 30
        ? { label: 'Medium', cls: 'bg-amber-100 text-amber-700', bar: 'bg-amber-500' }
        : { label: 'Low', cls: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-500' };

  const factors = data?.recommendations?.length
    ? data.recommendations.slice(0, 3)
    : [
        {
          category: 'utilization',
          title: 'Upload or load a report to inspect factors',
          issue: 'Connect a PDF report, manual entry, or simulated demo profile.',
          priority: 'Low',
        },
      ];

  const challenge = data?.challenge;
  const previewTasks = challenge?.tasks?.slice(0, 4) || [];
  const completedCount = challenge?.completedTasks?.length || 0;
  const goal = data?.activeGoal;

  const goalSteps = ['Plan', 'Improve', 'Stabilize', 'Apply'];
  const activeStepIndex = !goal
    ? 0
    : goal.progress >= 100
      ? 3
      : goal.progress >= 65
        ? 2
        : goal.progress >= 25
          ? 1
          : 0;

  return (
    <DashboardLayout>
      {/* Greeting Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
            {getGreeting()}, {getFirstName(user?.name)} <span aria-hidden>👋</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Here&apos;s your credit health overview and personalized insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDemo && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold">
              <Info className="w-3.5 h-3.5" /> SIMULATED DEMO DATA
            </span>
          )}
          {!hasReport && !loading && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleQuickLoadDemo}
                disabled={loadingDemo}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:brightness-105 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingDemo ? 'Loading...' : 'Load Simulated Demo'}
              </button>
              <Link
                to="/first-credit-path"
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50"
              >
                <BookOpen className="w-3.5 h-3.5" /> First Credit Path
              </Link>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-pulse">
          <div className="lg:col-span-5 h-52 bg-white/70 rounded-2xl" />
          <div className="lg:col-span-4 h-52 bg-white/70 rounded-2xl" />
          <div className="lg:col-span-3 h-52 bg-white/70 rounded-2xl" />
          <div className="lg:col-span-12 h-24 bg-white/70 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* ROW 1: Credit Score Gauge + Trend | Financial Health Ring | Ask CreditWise AI */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Credit Score Card */}
            <div className="lg:col-span-5 card-surface p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[16px] font-bold text-slate-900">Your Credit Score</h2>
                  <span
                    title={
                      hasReport
                        ? isDemo
                          ? 'Simulated demo score — not an official bureau report.'
                          : 'Score extracted or entered from your report.'
                        : 'No established credit history yet.'
                    }
                    className="text-slate-400 cursor-help"
                  >
                    <Info className="w-4 h-4" />
                  </span>
                </div>
                {hasReport && (
                  <Link to="/analyzer" className="text-xs font-semibold text-iris-600 hover:underline">
                    Analyze
                  </Link>
                )}
              </div>

              {hasReport && kpis.creditScore ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <CreditScoreGauge score={kpis.creditScore} label={scoreLabel} size={185} />
                  {hasTrendHistory ? (
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            (kpis.scoreChangeLastMonth ?? 0) >= 0
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {(kpis.scoreChangeLastMonth ?? 0) >= 0 ? '▲ +' : '▼ '}
                          {kpis.scoreChangeLastMonth ?? 0} pts
                        </span>
                        <span className="text-[11px] text-slate-500">vs last month</span>
                      </div>
                      <div className="h-[118px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={scoreHistory} margin={{ top: 20, right: 12, left: 12, bottom: 0 }}>
                            <defs>
                              <linearGradient id="scoreLineFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7c6cf0" stopOpacity={0.34} />
                                <stop offset="95%" stopColor="#7c6cf0" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                            />
                            <YAxis hide domain={['dataMin - 6', 'dataMax + 6']} />
                            <Tooltip
                              contentStyle={{
                                borderRadius: '10px',
                                border: '1px solid #e2e8f0',
                                fontSize: '12px',
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="score"
                              stroke="#6366f1"
                              strokeWidth={2.5}
                              fill="url(#scoreLineFill)"
                              dot={{ r: 3.5, fill: '#ffffff', stroke: '#6366f1', strokeWidth: 2 }}
                              label={({ x, y, value, index }) =>
                                index === 0 || index === scoreHistory.length - 1 ? (
                                  <text
                                    x={x}
                                    y={y - 9}
                                    textAnchor="middle"
                                    fill="#0f172a"
                                    fontSize={10.5}
                                    fontWeight={800}
                                  >
                                    {value}
                                  </text>
                                ) : null
                              }
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-center sm:text-left">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-50 text-iris-700 text-[10.5px] font-bold mb-1.5">
                        Single Report Snapshot
                      </span>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                        {data?.report?.bureau || 'Uploaded Report'}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Upload future reports to unlock your monthly score trend.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4 py-3">
                  <CreditScoreGauge score={null} size={170} />
                  <div className="text-center sm:text-left">
                    <p className="text-sm font-bold text-slate-800">No established credit history</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      We never fabricate credit scores. Complete a readiness assessment or load the simulated demo report.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                      <Link
                        to="/first-credit-path"
                        className="text-xs font-bold text-iris-600 hover:underline"
                      >
                        First Credit Path →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Financial Health Ring Card */}
            <div className="lg:col-span-4 card-surface p-5 flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[16px] font-bold text-slate-900">Financial Health</h2>
                <span
                  title="Internal habit health indicator (0-100%), NOT a bureau credit score."
                  className="text-slate-400 cursor-help"
                >
                  <Info className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-center gap-5 my-3">
                <HealthRing value={data?.financialHealth?.score ?? 82} size={108} />
                <div className="min-w-0">
                  <h3
                    className={`text-xl font-extrabold leading-tight ${
                      (data?.financialHealth?.score ?? 82) >= 75
                        ? 'text-emerald-600'
                        : (data?.financialHealth?.score ?? 82) >= 50
                          ? 'text-amber-600'
                          : 'text-rose-600'
                    }`}
                  >
                    {data?.financialHealth?.label || 'Good Health'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {data?.financialHealth?.summary || 'Your overall financial habits are on track.'}
                  </p>
                </div>
              </div>
              <div />
            </div>

            {/* Ask CreditWise AI Promo Card */}
            <div className="lg:col-span-3 rounded-2xl p-5 bg-gradient-to-br from-[#e7e9ff] via-[#dfe3ff] to-[#d0d6ff] border border-indigo-200/70 shadow-card flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center gap-3">
                <RobotAvatar className="w-20 h-20 shrink-0" />
                <div>
                  <h2 className="text-[17px] font-extrabold text-slate-900 leading-tight">
                    Ask <br /> CreditWise AI
                  </h2>
                  <p className="text-[11.5px] text-slate-600 mt-1 leading-snug">
                    Get instant answers about your credit, loans and finances.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/ai-coach')}
                className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6b5ce7] to-[#5a55e8] hover:brightness-105 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/25 transition"
              >
                Chat Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ROW 2: 6 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
            {/* Credit Utilization */}
            <div className="card-surface p-4 flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <Wallet className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500 truncate">Credit Utilization</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-lg font-extrabold text-slate-900">{utilDisplay}</span>
                    {hasReport && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${utilBadge.cls}`}>
                        {utilBadge.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${utilBadge.bar}`}
                  style={{ width: `${Math.min(100, util)}%` }}
                />
              </div>
            </div>

            {/* Outstanding Balance */}
            <div className="card-surface p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Coins className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 truncate">Outstanding Balance</p>
                <p className="text-lg font-extrabold text-slate-900 mt-0.5 truncate">
                  {formatINR(kpis.outstandingBalance || 0)}
                </p>
              </div>
            </div>

            {/* Active Loans */}
            <div className="card-surface p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 truncate">Active Loans</p>
                <p className="text-lg font-extrabold text-slate-900 mt-0.5">{kpis.activeLoans ?? 0}</p>
              </div>
            </div>

            {/* Monthly EMI */}
            <div className="card-surface p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-indigo-100 text-iris-600 flex items-center justify-center shrink-0">
                <CalendarClock className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 truncate">Monthly EMI</p>
                <p className="text-lg font-extrabold text-slate-900 mt-0.5 truncate">
                  {formatINR(kpis.monthlyEMI || 0)}
                </p>
              </div>
            </div>

            {/* Payment History */}
            <div className="card-surface p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 truncate">Payment History</p>
                <p
                  className={`text-[15px] font-extrabold mt-0.5 truncate ${
                    String(kpis.paymentHistoryLabel).toLowerCase().includes('missed')
                      ? 'text-rose-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {kpis.paymentHistoryLabel || 'No Data'}
                </p>
              </div>
            </div>

            {/* Recent Enquiries */}
            <div className="card-surface p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                <Search className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 truncate">Recent Enquiries</p>
                <p className="text-lg font-extrabold text-slate-900 mt-0.5">{kpis.recentEnquiries ?? 0}</p>
              </div>
            </div>
          </div>

          {/* ROW 3: Top Factors | 30-60-90 Day Challenge | Your Goal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Top Factors Affecting Your Credit */}
            <div className="lg:col-span-5 card-surface p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h2 className="text-[15.5px] font-bold text-slate-900">Top Factors Affecting Your Credit</h2>
              </div>

              <div className="space-y-3">
                {factors.map((f, idx) => {
                  const Icon =
                    f.category === 'utilization'
                      ? CreditCard
                      : f.category === 'enquiries'
                        ? Layers
                        : Percent;
                  const badge =
                    f.priority === 'High'
                      ? 'bg-rose-100 text-rose-600'
                      : f.priority === 'Medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700';
                  return (
                    <div
                      key={f._id || idx}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-white border border-slate-200/70 text-iris-600 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-slate-900 truncate">{f.title}</p>
                          <p className="text-[11.5px] text-slate-500 mt-0.5 line-clamp-1">{f.issue}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge}`}>
                        {f.priority}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 30-60-90 Day Challenge */}
            <div className="lg:col-span-4 card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-indigo-100 text-iris-600 flex items-center justify-center">
                      <Target className="w-4 h-4" />
                    </span>
                    <h2 className="text-[15.5px] font-bold text-slate-900">Your 30-60-90 Day Challenge</h2>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
                  <span>{completedCount} of {challenge?.tasks?.length || 10} tasks done</span>
                  <span>{challenge?.progress || 0}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden mb-4">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5a67f2] to-[#9b8afb] transition-all duration-500"
                    style={{ width: `${Math.max(4, challenge?.progress || 0)}%` }}
                  />
                </div>

                <div className="space-y-2.5">
                  {previewTasks.map((t) => (
                    <button
                      key={t.taskId}
                      onClick={() => challenge && toggleChallengeTask(challenge._id, t.taskId, !t.completed)}
                      className="w-full flex items-center gap-2.5 text-left text-[12.5px] group"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 group-hover:text-iris-500 shrink-0" />
                      )}
                      <span className={t.completed ? 'text-slate-700 font-medium' : 'text-slate-600'}>
                        {t.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-center">
                <Link
                  to="/challenge"
                  className="text-xs font-bold text-iris-600 hover:text-iris-700 inline-flex items-center gap-1"
                >
                  View Full Plan <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Your Goal Card */}
            <div className="lg:col-span-3 card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </span>
                  <h2 className="text-[15.5px] font-bold text-slate-900">Your Goal</h2>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] text-slate-700 leading-snug">
                    {goal ? (
                      <>
                        {goal.title}
                        <span className="block font-extrabold text-slate-900 mt-0.5">{goal.progress}% Complete</span>
                      </>
                    ) : (
                      <>
                        Set a target like <strong className="text-slate-900">Home Loan in 6 Months</strong>
                      </>
                    )}
                  </p>
                  <GoalHouse />
                </div>

                {/* 4-Step Timeline */}
                <div className="mt-5 flex items-center justify-between relative">
                  <div className="absolute left-3 right-3 top-3 h-0.5 bg-slate-200" />
                  {goalSteps.map((step, i) => {
                    const done = i < activeStepIndex;
                    const active = i === activeStepIndex;
                    return (
                      <div key={step} className="relative z-10 flex flex-col items-center gap-1.5">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                            done
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : active
                                ? 'bg-iris-600 border-indigo-200 text-white'
                                : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          {done || active ? '✓' : ''}
                        </span>
                        <span
                          className={`text-[10.5px] font-semibold ${
                            active || done ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => navigate('/goals')}
                className="mt-5 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c6cf0] to-[#6366f1] hover:brightness-105 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                {goal ? 'View Roadmap' : 'Create a Goal'} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ROW 4: Explore Financial Tools */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[16px] font-extrabold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-iris-600 fill-iris-600" />
                Explore Financial Tools
              </h2>
              <Link
                to="/analyzer"
                className="text-xs font-bold text-iris-600 hover:underline inline-flex items-center gap-1"
              >
                View All Tools <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {QUICK_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.title}
                    to={tool.to}
                    className={`group rounded-2xl p-4 border border-white/80 hover:border-indigo-200/80 shadow-card hover:shadow-soft transition-colors flex flex-col justify-between ${tool.bg}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tool.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[13px] font-bold text-slate-900 leading-snug">{tool.title}</h3>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{tool.desc}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <ArrowRight className="w-4 h-4 text-slate-700 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DashboardPage;
