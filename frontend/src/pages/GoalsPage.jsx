import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Target,
  Calendar,
  GitBranch,
  BarChart3,
  ShieldCheck,
  Home,
  Car,
  Wallet,
  CreditCard,
  TrendingUp,
  ArrowRight,
  Pencil,
  Check,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ChevronDown,
  FileSearch,
  CalendarCheck,
  FolderOpen,
  Rocket,
  List,
  Trash2,
  X,
  Plus,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { GoalCardCalendar, GoalHeroHouseTarget, GoalHouse } from '../components/Illustrations';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, formatDateShort } from '../utils/formatters';

const GOAL_CARDS = [
  { goalType: 'home_loan', label: 'Home Loan', defaultAmount: 5000000, defaultMonths: 6, icon: Home, color: 'text-rose-500', bg: 'bg-rose-50' },
  { goalType: 'car_loan', label: 'Car Loan', defaultAmount: 800000, defaultMonths: 4, icon: Car, color: 'text-blue-600', bg: 'bg-blue-50' },
  { goalType: 'personal_loan', label: 'Personal Loan', defaultAmount: 300000, defaultMonths: 4, icon: Wallet, color: 'text-amber-500', bg: 'bg-amber-50' },
  { goalType: 'credit_card_upgrade', label: 'Credit Card Upgrade', defaultAmount: 150000, defaultMonths: 3, icon: CreditCard, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { goalType: 'reduce_utilization', label: 'Higher Credit Score', defaultAmount: 0, defaultMonths: 3, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const MILESTONE_ICONS = [FileSearch, CreditCard, CalendarCheck, ShieldCheck, FolderOpen, Rocket];

const getMonthYearLabel = (startDate, offsetIndex) => {
  const base = startDate ? new Date(startDate) : new Date();
  const d = new Date(base.getFullYear(), base.getMonth() + offsetIndex, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const getMonthCountBetween = (targetDate, fallback = 6) => {
  if (!targetDate) return fallback;
  const diffMs = new Date(targetDate).getTime() - Date.now();
  const months = Math.round(diffMs / (1000 * 60 * 60 * 24 * 30.44));
  return Math.max(1, months);
};

const TargetScoreRing = ({ value = 0, size = 76 }) => {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  const sw = 7;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7fb" strokeWidth={sw} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#5f43f3"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="absolute text-lg font-black text-[#080d24]">{Math.round(pct)}%</span>
    </div>
  );
};

export const GoalsPage = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creatingType, setCreatingType] = useState(null);
  const [viewMode, setViewMode] = useState('timeline');
  const [expandedMilestone, setExpandedMilestone] = useState('m1');
  const [showAllGoals, setShowAllGoals] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', targetAmount: 0 });

  const loadAll = async (notify = false) => {
    if (notify) setRefreshing(true);
    try {
      const [goalRes, dashRes] = await Promise.all([api.get('/goals'), api.get('/credit/dashboard')]);
      const list = goalRes.data.goals || [];
      setGoals(list);
      setDashboard(dashRes.data.data || null);
      if (list.length > 0) {
        setSelectedGoalId((prev) => (prev && list.some((g) => g._id === prev) ? prev : list[0]._id));
      }
      if (notify) showToast('Goal progress synced with your live financial data!');
    } catch {
      showToast('Failed to load goals.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeGoal = goals.find((g) => g._id === selectedGoalId) || goals[0] || null;
  const roadmapSteps = activeGoal?.dynamicMilestones || [];

  const handleSelectGoalType = async (card) => {
    const existing = goals.find((g) => g.goalType === card.goalType);
    if (existing) {
      setSelectedGoalId(existing._id);
      setExpandedMilestone(existing.dynamicMilestones?.[0]?.id || 'm1');
      showToast(`Switched to your ${card.label} roadmap.`, 'info');
      return;
    }
    setCreatingType(card.goalType);
    try {
      const { data } = await api.post('/goals', {
        goalType: card.goalType,
        title: `Get ready for a ${card.label}`,
        targetAmount: card.defaultAmount,
      });
      setGoals((prev) => [data.goal, ...prev]);
      setSelectedGoalId(data.goal._id);
      setExpandedMilestone('m1');
      showToast(`${card.label} roadmap created!`);
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not create goal roadmap.', 'error');
    } finally {
      setCreatingType(null);
    }
  };

  const deleteGoal = async (goalId) => {
    try {
      await api.delete(`/goals/${goalId}`);
      showToast('Goal deleted.');
      setGoals((prev) => {
        const next = prev.filter((g) => g._id !== goalId);
        if (selectedGoalId === goalId) setSelectedGoalId(next[0]?._id || null);
        return next;
      });
    } catch {
      showToast('Could not delete goal.', 'error');
    }
  };

  const openEditModal = () => {
    if (!activeGoal) return;
    setEditForm({
      title: activeGoal.title,
      targetAmount: activeGoal.targetAmount || 0,
    });
    setEditModalOpen(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!activeGoal) return;
    try {
      const { data } = await api.patch(`/goals/${activeGoal._id}`, {
        title: editForm.title,
        targetAmount: Number(editForm.targetAmount) || 0,
      });
      setGoals((prev) => prev.map((g) => (g._id === activeGoal._id ? data.goal : g)));
      setEditModalOpen(false);
      showToast('Goal updated!');
    } catch {
      showToast('Could not update goal.', 'error');
    }
  };

  const handleUpdateProgressCta = async () => {
    await loadAll(true);
    const nextIncomplete = roadmapSteps.find((m) => m.progress < 100);
    if (nextIncomplete) {
      setViewMode('timeline');
      setExpandedMilestone(nextIncomplete.id);
    }
  };

  // Compute real live stats
  const kpis = dashboard?.kpis || {};
  const currentScore = kpis.creditScore ?? null;
  const targetScore = 750;
  const scorePinPct = currentScore ? Math.min(98, Math.max(2, ((currentScore - 300) / 600) * 100)) : 50;

  const totalMilestones = activeGoal?.totalStepsCount ?? roadmapSteps.length;
  const completedMilestones = activeGoal?.completedStepsCount ?? roadmapSteps.filter((m) => m.progress === 100).length;
  const monthsRemaining = activeGoal ? getMonthCountBetween(activeGoal.targetDate, totalMilestones || 6) : 6;
  const readyByStr = activeGoal?.targetDate
    ? new Date(activeGoal.targetDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Jun 2027';

  // Live Key Focus Areas derived from user's real metrics
  const util = Number(kpis.creditUtilization || 0);
  const enq = Number(kpis.recentEnquiries || 0);
  const missed = dashboard?.report?.missedPayments ?? 0;
  const activeLoans = Number(kpis.activeLoans || 0);
  const focusAreas = [
    {
      label: 'Payment History',
      pct: missed === 0 ? 85 : Math.max(25, 85 - missed * 25),
      bar: missed === 0 ? 'bg-[#16a34a]' : 'bg-[#f97316]',
    },
    {
      label: 'Credit Utilization',
      pct: util <= 30 ? 90 : util <= 50 ? 60 : 40,
      bar: util <= 30 ? 'bg-[#16a34a]' : 'bg-[#f59e0b]',
    },
    {
      label: 'Credit Mix',
      pct: activeLoans >= 2 ? 75 : activeLoans === 1 ? 60 : 45,
      bar: activeLoans >= 1 ? 'bg-[#16a34a]' : 'bg-[#f59e0b]',
    },
    {
      label: 'Credit Age',
      pct: dashboard?.hasReport ? 65 : 30,
      bar: dashboard?.hasReport ? 'bg-[#16a34a]' : 'bg-[#f59e0b]',
    },
    {
      label: 'Credit Enquiries',
      pct: enq <= 1 ? 85 : enq === 2 ? 65 : 50,
      bar: enq <= 1 ? 'bg-[#16a34a]' : 'bg-[#f59e0b]',
    },
  ];

  const activeGoalCardMeta = GOAL_CARDS.find((c) => c.goalType === activeGoal?.goalType) || GOAL_CARDS[0];

  return (
    <DashboardLayout>
      <div className="grid xl:grid-cols-12 gap-4 items-start">
        {/* LEFT MAIN AREA (Hero + Goal Picker + Summary + Roadmap) */}
        <div className="xl:col-span-9 space-y-4 min-w-0">
          {/* Hero Header Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#eeecff] via-[#f1f0ff] to-[#e2e2ff] border border-indigo-100/90 shadow-card p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-4 overflow-hidden relative">
            <div className="min-w-0 z-10 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-white shadow-sm text-[#5b3df5] flex items-center justify-center shrink-0">
                  <Target className="w-6 h-6 stroke-[2.4]" />
                </span>
                <h1 className="text-2xl sm:text-[28px] font-black text-[#080d24] tracking-tight leading-tight">
                  Goal Mode — <span className="text-[#5b3df5]">Credit Goal Planner</span>
                </h1>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-600 max-w-xl">
                Create a structured month-by-month preparation roadmap and move closer to your financial goals.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {[
                  { label: 'Set a Goal', icon: Calendar },
                  { label: 'Follow Roadmap', icon: GitBranch },
                  { label: 'Track Progress', icon: BarChart3 },
                  { label: 'Improve Credit', icon: ShieldCheck },
                ].map((chip) => {
                  const Icon = chip.icon;
                  return (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-indigo-100 text-xs font-extrabold text-[#151a33] shadow-sm"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#5b3df5]" />
                      {chip.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="hidden sm:block shrink-0 z-10">
              <GoalHeroHouseTarget />
            </div>
          </div>

          {/* Choose Your Financial Goal Selector Card */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <h2 className="text-[17px] font-black text-[#080d24]">Choose Your Financial Goal</h2>
              <button
                onClick={() => setShowAllGoals((s) => !s)}
                className="text-xs font-extrabold text-[#5b3df5] hover:underline inline-flex items-center gap-1"
              >
                {showAllGoals ? 'Hide Saved Goals' : `View All Goals (${goals.length})`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {GOAL_CARDS.map((card) => {
                const Icon = card.icon;
                const isSelected = activeGoal?.goalType === card.goalType;
                return (
                  <button
                    key={card.goalType}
                    onClick={() => handleSelectGoalType(card)}
                    disabled={creatingType === card.goalType}
                    className={`relative rounded-2xl p-4 border text-center flex flex-col items-center justify-center gap-2 transition-colors ${
                      isSelected
                        ? 'border-2 border-[#5b3df5] bg-[#f7f5ff] shadow-[0_6px_16px_rgba(91,61,245,0.12)]'
                        : 'border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-slate-50/70'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#5b3df5] text-white flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.bg} ${card.color}`}>
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="text-[12.5px] font-extrabold text-[#080d24] leading-tight">
                      {creatingType === card.goalType ? 'Creating...' : card.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Optional expandable Saved Goals strip */}
            {showAllGoals && (
              <div className="mt-4 pt-4 border-t border-slate-100 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {goals.map((g) => (
                  <div
                    key={g._id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      activeGoal?._id === g._id ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setSelectedGoalId(g._id);
                        setShowAllGoals(false);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-xs font-extrabold text-slate-900 truncate">{g.title}</p>
                      <p className="text-[11px] font-semibold text-slate-500">{g.progress}% complete</p>
                    </button>
                    <button
                      onClick={() => deleteGoal(g._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Split: Left Active Goal Summary | Right Preparation Roadmap */}
          {loading ? (
            <div className="card-surface p-10 text-center text-sm font-semibold text-slate-500">
              Loading your credit goal roadmap...
            </div>
          ) : !activeGoal ? (
            <div className="card-surface p-10 text-center">
              <Target className="w-10 h-10 text-indigo-300 mx-auto mb-3" />
              <h3 className="text-base font-extrabold text-slate-900">Choose a financial goal above</h3>
              <p className="text-sm text-slate-500 mt-1">
                Select Home Loan, Car Loan, Personal Loan, Credit Card Upgrade, or Higher Credit Score to generate your
                roadmap.
              </p>
              <button
                onClick={() => handleSelectGoalType(GOAL_CARDS[0])}
                className="mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7452ff] text-white text-sm font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Create Home Loan Goal
              </button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-4 items-stretch">
              {/* Left Active Goal Summary Card */}
              <div className="lg:col-span-4 card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="rounded-2xl bg-gradient-to-br from-[#eef2ff] to-[#e4e8ff] py-4 px-3 flex items-center justify-center mb-4">
                    <GoalHouse />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[17px] font-black text-[#080d24] leading-snug">{activeGoal.title}</h3>
                    <button
                      onClick={openEditModal}
                      title="Edit goal details"
                      className="p-1.5 rounded-lg text-[#5b3df5] hover:bg-indigo-50 shrink-0 transition"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-5 divide-y divide-slate-100 text-[13px]">
                    <div className="flex items-center justify-between py-2.5">
                      <span className="flex items-center gap-2 text-slate-600 font-semibold">
                        <Wallet className="w-4 h-4 text-slate-400" /> Loan Amount
                      </span>
                      <span className="font-extrabold text-[#080d24]">
                        {activeGoal.targetAmount > 0
                          ? formatINR(activeGoal.targetAmount)
                          : activeGoalCardMeta.defaultAmount > 0
                            ? formatINR(activeGoalCardMeta.defaultAmount)
                            : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="flex items-center gap-2 text-slate-600 font-semibold">
                        <Target className="w-4 h-4 text-slate-400" /> Target Credit Score
                      </span>
                      <span className="font-extrabold text-[#080d24]">{targetScore}+</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-2xl font-black text-[#5b3df5]">{activeGoal.progress}%</span>
                    <span className="text-sm font-bold text-[#080d24]">Complete</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-indigo-100/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#7c5cf6] transition-all duration-500"
                      style={{ width: `${Math.max(4, activeGoal.progress)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Right Preparation Roadmap Card */}
              <div className="lg:col-span-8 card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-[17px] font-black text-[#080d24]">Your Preparation Roadmap</h2>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
                    <button
                      onClick={() => setViewMode('timeline')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
                        viewMode === 'timeline'
                          ? 'bg-[#5b3df5] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" /> Timeline View
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
                        viewMode === 'list'
                          ? 'bg-[#5b3df5] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" /> List View
                    </button>
                  </div>
                </div>

                {/* Timeline / List Content */}
                <div className="relative space-y-2.5">
                  {viewMode === 'timeline' && (
                    <div className="hidden sm:block absolute left-[11px] top-6 bottom-6 w-[2px] bg-[#6d51f6]/45" />
                  )}

                  {roadmapSteps.map((m, idx) => {
                    const pct = Number(m.progress || 0);
                    const statusLabel = m.status || (pct === 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Pending');
                    const statusPill =
                      statusLabel === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : statusLabel === 'Action Needed'
                          ? 'bg-rose-100 text-rose-700'
                          : statusLabel === 'In Progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600';
                    const barColor =
                      statusLabel === 'Completed'
                        ? 'bg-[#16a34a]'
                        : statusLabel === 'Action Needed'
                          ? 'bg-[#f43f5e]'
                          : pct > 0
                            ? 'bg-[#5b3df5]'
                            : 'bg-slate-200';
                    const Icon = MILESTONE_ICONS[idx % MILESTONE_ICONS.length];
                    const isOpen = viewMode === 'list' || expandedMilestone === m.id;

                    return (
                      <div key={m.id} className="relative flex items-start gap-3">
                        {/* Vertical node circle */}
                        {viewMode === 'timeline' && (
                          <span
                            className={`hidden sm:flex relative z-10 w-6 h-6 mt-4 rounded-full border-2 items-center justify-center shrink-0 bg-white ${
                              statusLabel === 'Completed'
                                ? 'border-[#16a34a]'
                                : statusLabel === 'Action Needed'
                                  ? 'border-[#f43f5e]'
                                  : pct > 0
                                    ? 'border-[#5b3df5]'
                                    : 'border-[#7c66f5]'
                            }`}
                          >
                            {statusLabel === 'Completed' && <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />}
                            {statusLabel === 'Action Needed' && <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]" />}
                            {statusLabel === 'In Progress' && <span className="w-2.5 h-2.5 rounded-full bg-[#5b3df5]" />}
                          </span>
                        )}

                        <div className="flex-1 min-w-0 rounded-2xl border border-slate-100 bg-[#fbfbff] overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMilestone((prev) => (prev === m.id ? null : m.id))
                            }
                            className="w-full px-3.5 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3 text-left hover:bg-indigo-50/40 transition-colors"
                          >
                            {/* Step Label (date-free) */}
                            <div className="w-16 shrink-0">
                              <p className="text-xs font-black text-[#4328c9] leading-tight">Step {idx + 1}</p>
                              <p className="text-[10.5px] font-semibold text-slate-500">{m.phase}</p>
                            </div>

                            {/* Icon Badge */}
                            <span className="w-9 h-9 rounded-xl bg-[#efebff] text-[#5b3df5] flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                            </span>

                            {/* Full Title & Subtitle (no premature ellipsis) */}
                            <div className="flex-1 min-w-[160px]">
                              <p className="text-[13px] font-extrabold text-[#080d24] leading-snug">
                                {m.title}
                              </p>
                              <p className="text-[11px] font-medium text-slate-500 mt-0.5">{m.subtitle}</p>
                            </div>

                            {/* Live Progress Bar */}
                            <div className="hidden lg:flex items-center gap-2 w-24 shrink-0">
                              <div className="flex-1 h-2 rounded-full bg-slate-200/80 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${barColor} transition-all duration-500`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-extrabold text-slate-700 w-8 text-right">{pct}%</span>
                            </div>

                            {/* Status Pill */}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold shrink-0 whitespace-nowrap ${statusPill}`}
                            >
                              {statusLabel === 'Completed' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : statusLabel === 'Action Needed' ? (
                                <AlertTriangle className="w-3 h-3" />
                              ) : pct > 0 ? (
                                <RefreshCw className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              {statusLabel}
                            </span>

                            {viewMode === 'timeline' &&
                              (isOpen ? (
                                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                              ))}
                          </button>

                          {/* Dynamic Live Financial Metric Checks (zero manual todo checkboxes!) */}
                          {isOpen && (
                            <div className="px-4 py-3 border-t border-slate-100 bg-white space-y-2.5">
                              {m.metrics.map((metric) => {
                                const mColor =
                                  metric.status === 'completed'
                                    ? 'text-emerald-600 bg-emerald-50 border-emerald-200/70'
                                    : metric.status === 'action_needed'
                                      ? 'text-rose-600 bg-rose-50 border-rose-200/70'
                                      : metric.status === 'in_progress'
                                        ? 'text-amber-700 bg-amber-50 border-amber-200/70'
                                        : 'text-slate-600 bg-slate-50 border-slate-200/70';
                                const mBar =
                                  metric.status === 'completed'
                                    ? 'bg-[#16a34a]'
                                    : metric.status === 'action_needed'
                                      ? 'bg-[#f43f5e]'
                                      : 'bg-[#5b3df5]';
                                return (
                                  <div
                                    key={metric.id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-100"
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-extrabold text-[#080d24]">{metric.label}</span>
                                        <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${mColor}`}>
                                          {metric.pct}%
                                        </span>
                                      </div>
                                      <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                                        {metric.currentText} <span className="text-slate-400">•</span>{' '}
                                        <span>Goal: {metric.targetText}</span>
                                      </p>
                                      <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-slate-200/80 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${mBar} transition-all duration-500`}
                                          style={{ width: `${metric.pct}%` }}
                                        />
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => navigate(metric.actionTo)}
                                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-indigo-200/90 hover:bg-[#efebff] text-[#4f38d6] text-xs font-extrabold transition"
                                    >
                                      {metric.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT INSIGHTS SIDEBAR */}
        <div className="xl:col-span-3 space-y-4">
          {/* Goal Progress Card */}
          <div className="card-surface p-5 flex items-center gap-4">
            <TargetScoreRing value={activeGoal?.progress || 0} size={76} />
            <div className="flex-1 min-w-0">
              <h3 className="text-[16px] font-black text-[#080d24]">Goal Progress</h3>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                {completedMilestones} of {totalMilestones || 6} steps completed
              </p>
              <div className="mt-2.5 h-2 rounded-full bg-indigo-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#7c5cf6] transition-all duration-500"
                  style={{ width: `${Math.max(4, activeGoal?.progress || 0)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Target Credit Score Card */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[15.5px] font-black text-[#080d24]">Target Credit Score</h3>
              <span className="text-xl font-black text-[#5b3df5]">{targetScore}+</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold mb-4">
              <span className="text-slate-500">Current Score</span>
              <span className="text-base font-black text-[#080d24]">
                {currentScore !== null ? currentScore : 'No History'}
              </span>
            </div>

            {/* Rainbow 300 - 900 Score Track */}
            <div className="relative pt-5 pb-1">
              {currentScore !== null && (
                <div
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${scorePinPct}%` }}
                >
                  <span className="text-[11px] font-black text-[#080d24] leading-none mb-0.5">{currentScore}</span>
                  <span className="w-3 h-3 rounded-full bg-[#080d24] border-2 border-white shadow" />
                </div>
              )}
              <div
                className="h-2.5 w-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #ef4444 0%, #f59e0b 32%, #eab308 52%, #22c55e 100%)',
                }}
              />
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mt-1.5">
                <span>300</span>
                <span>900</span>
              </div>
            </div>
          </div>

          {/* Readiness Status Card (live, date-free) */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-[#eeecff] to-[#e4e3ff] border border-indigo-100/90 shadow-card flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4328c9]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Readiness Status</span>
              </div>
              <p className="text-2xl font-black text-[#4328c9] mt-1">
                {completedMilestones} / {totalMilestones || 0} Done
              </p>
              <p className="text-[11.5px] font-semibold text-slate-600 mt-0.5">
                Updates live with your financial data
              </p>
            </div>
            <GoalCardCalendar />
          </div>

          {/* Key Focus Areas Card */}
          <div className="card-surface p-5">
            <h3 className="text-[15.5px] font-black text-[#080d24] flex items-center gap-2 mb-3.5">
              <Target className="w-4 h-4 text-[#5b3df5]" /> Key Focus Areas
            </h3>
            <div className="space-y-3">
              {focusAreas.map((area) => (
                <div key={area.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-5 font-bold text-slate-700 truncate">{area.label}</span>
                  <div className="col-span-5 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${area.bar} transition-all duration-500`}
                      style={{ width: `${area.pct}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-extrabold text-[#080d24]">{area.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Full-Width CTA */}
          <button
            onClick={handleUpdateProgressCta}
            disabled={refreshing}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#5b3df5] to-[#7452ff] hover:brightness-105 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(91,61,245,0.3)] disabled:opacity-60 transition"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Syncing Live Data...' : 'Sync Live Progress'}
          </button>
        </div>
      </div>

      {/* Edit Goal Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#080d24]">Edit Goal Details</h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Goal Title</label>
              <input
                required
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#5b3df5]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Loan / Goal Amount (₹)</label>
              <input
                type="number"
                min={0}
                value={editForm.targetAmount}
                onChange={(e) => setEditForm({ ...editForm, targetAmount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#5b3df5]"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7452ff] text-white text-sm font-extrabold"
              >
                Save Goal
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default GoalsPage;
