import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Zap,
  Upload,
  CreditCard,
  CalendarCheck,
  Search,
  Layers,
  Calendar,
  TrendingUp,
  Target,
  FileText,
  Bell,
  Check,
  Sparkles,
  RefreshCw,
  BarChart3,
  ArrowRight,
  Info,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { RobotAvatar } from '../components/Illustrations';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDateShort, formatINR } from '../utils/formatters';

const ACTION_ICON_MAP = {
  report: FileText,
  card: CreditCard,
  bell: Bell,
  layers: Layers,
};

const MiniScoreArc = ({ score = null }) => {
  const pct = score !== null ? Math.min(1, Math.max(0.05, (score - 300) / 600)) : 0.1;
  const r = 42;
  const circ = Math.PI * r;
  const offset = circ * (1 - pct);
  return (
    <svg viewBox="0 0 110 64" className="w-[104px] h-[60px] shrink-0">
      <path
        d="M 13 54 A 42 42 0 0 1 97 54"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M 13 54 A 42 42 0 0 1 97 54"
        fill="none"
        stroke="#ffffff"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.7s ease' }}
      />
    </svg>
  );
};

export const ChallengePage = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [program, setProgram] = useState(null);
  const [activePhase, setActivePhase] = useState('30_days');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProgram = async (notify = false) => {
    if (notify) setRefreshing(true);
    try {
      const { data } = await api.get('/challenges');
      setProgram(data.program);
      if (notify) showToast('Improvement plan synced with your latest data!');
    } catch {
      showToast('Failed to load Credit Improvement Program.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProgram();
  }, []);

  const kpis = program?.kpis || {};
  const phases = program?.phases || {};
  const currentPhaseObj = phases[activePhase] || phases['30_days'];
  const overallPct = program?.overallProgress ?? 0;
  const score = kpis.creditScore ?? null;
  const targetScore = program?.targetScore ?? 750;
  const util = Number(kpis.creditUtilization ?? 0);
  const utilDisplay = Number.isInteger(util) ? `${util}%` : `${util.toFixed(1)}%`;
  const prevUtilDisplay =
    kpis.previousUtilization !== null && kpis.previousUtilization !== undefined
      ? Number.isInteger(kpis.previousUtilization)
        ? `${kpis.previousUtilization}%`
        : `${kpis.previousUtilization.toFixed(1)}%`
      : null;

  const utilPillStyle =
    kpis.utilizationStatus === 'Improving' || kpis.utilizationStatus === 'Healthy'
      ? 'bg-emerald-100 text-emerald-700'
      : kpis.utilizationStatus === 'Moderate'
        ? 'bg-amber-100 text-amber-800'
        : kpis.utilizationStatus === 'High'
          ? 'bg-rose-100 text-rose-700'
          : 'bg-slate-100 text-slate-600';

  const onTimePct = kpis.onTimePaymentsPct;
  const onTimePill =
    onTimePct === null || onTimePct === undefined
      ? { label: 'No Data', cls: 'bg-slate-100 text-slate-600' }
      : onTimePct >= 95
        ? { label: 'Good', cls: 'bg-emerald-100 text-emerald-700' }
        : { label: 'Needs Care', cls: 'bg-amber-100 text-amber-800' };

  const enquiries = Number(kpis.enquiries ?? 0);
  const enqPill =
    enquiries <= 1
      ? { label: 'Low', cls: 'bg-emerald-100 text-emerald-700' }
      : enquiries === 2
        ? { label: 'Medium', cls: 'bg-amber-100 text-amber-800' }
        : { label: 'High', cls: 'bg-rose-100 text-rose-700' };

  const phaseTabs = [
    { key: '30_days', title: '30 Days', sub: 'Audit & Organize', icon: Calendar },
    { key: '60_days', title: '60 Days', sub: 'Reduce & Build', icon: TrendingUp },
    { key: '90_days', title: '90 Days', sub: 'Sustain & Reassess', icon: Target },
  ];

  return (
    <DashboardLayout>
      {/* Top Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#5b3df5] to-[#7c5cf6] text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(91,61,245,0.3)]">
            <Zap className="w-6 h-6 fill-white" />
          </span>
          <div>
            <h1 className="text-2xl sm:text-[26px] font-black text-[#080d24] tracking-tight leading-tight">
              Credit Improvement Program
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
              A dynamic, data-driven plan to improve your credit habits in 30–60–90 days.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100/90 text-emerald-700 text-xs font-extrabold">
            <Zap className="w-3.5 h-3.5 fill-emerald-600" /> Plan Active
          </span>
          {program?.startedAt && (
            <span className="text-xs font-bold text-slate-600">
              Started: {formatDateShort(program.startedAt)}
            </span>
          )}
          <button
            onClick={() => navigate('/analyzer')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7452ff] hover:brightness-105 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_6px_16px_rgba(91,61,245,0.28)] transition"
          >
            <Upload className="w-3.5 h-3.5" /> Update Credit Report
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card-surface p-12 text-center text-sm font-semibold text-slate-500">
          Calculating your dynamic 30-60-90 day program...
        </div>
      ) : (
        <div className="space-y-4">
          {/* ROW 1: 5 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            {/* Purple Score Feature Card */}
            <div className="sm:col-span-2 lg:col-span-4 rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#5b3df5] via-[#6747f5] to-[#7c5cf6] text-white shadow-[0_10px_24px_rgba(91,61,245,0.28)] flex items-center gap-4">
              <MiniScoreArc score={score} />
              <div className="min-w-0">
                <p className="text-xs font-bold text-indigo-100">Your Credit Score</p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-3xl font-black leading-none">
                    {score !== null ? score : '—'}
                  </span>
                  {kpis.scoreDelta !== null && kpis.scoreDelta !== undefined ? (
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold">
                      {kpis.scoreDelta >= 0 ? `↑ +${kpis.scoreDelta}` : `↓ ${kpis.scoreDelta}`} pts
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10.5px] font-bold">
                      {score !== null ? 'Latest' : 'No History'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-indigo-100/90 font-semibold mt-1">
                  Updated: {kpis.updatedAt ? formatDateShort(kpis.updatedAt) : 'Not uploaded'}
                </p>
              </div>
            </div>

            {/* Credit Utilization */}
            <div className="lg:col-span-2 card-surface p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <CreditCard className="w-4 h-4 text-[#5b3df5]" />
                <span className="truncate">Credit Utilization</span>
              </div>
              <div className="my-2 flex items-baseline gap-1.5 flex-wrap">
                {prevUtilDisplay && (
                  <>
                    <span className="text-base font-extrabold text-rose-500">{prevUtilDisplay}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 inline" />
                  </>
                )}
                <span
                  className={`text-xl font-black ${
                    util <= 30 ? 'text-emerald-600' : util <= 50 ? 'text-amber-600' : 'text-rose-600'
                  }`}
                >
                  {utilDisplay}
                </span>
              </div>
              <span className={`self-start px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${utilPillStyle}`}>
                {kpis.utilizationStatus}
              </span>
            </div>

            {/* On-Time Payments */}
            <div className="lg:col-span-2 card-surface p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <CalendarCheck className="w-4 h-4 text-[#5b3df5]" />
                <span className="truncate">On-time Payments</span>
              </div>
              <p className="text-2xl font-black text-[#080d24] my-2">
                {onTimePct !== null && onTimePct !== undefined ? `${onTimePct}%` : '—'}
              </p>
              <span className={`self-start px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${onTimePill.cls}`}>
                {onTimePill.label}
              </span>
            </div>

            {/* Active Enquiries */}
            <div className="lg:col-span-2 card-surface p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Search className="w-4 h-4 text-[#5b3df5]" />
                <span className="truncate">Active Enquiries</span>
              </div>
              <p className="text-2xl font-black text-[#080d24] my-2">{enquiries}</p>
              <span className={`self-start px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${enqPill.cls}`}>
                {enqPill.label}
              </span>
            </div>

            {/* Total Debt */}
            <div className="lg:col-span-2 card-surface p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Layers className="w-4 h-4 text-[#5b3df5]" />
                <span className="truncate">Total Debt</span>
              </div>
              <p className="text-xl font-black text-[#080d24] my-2 truncate">
                {formatINR(kpis.totalDebt || 0)}
              </p>
              <span className="self-start px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-emerald-100 text-emerald-700">
                {kpis.totalDebt > 0 ? 'Tracked' : 'Clear'}
              </span>
            </div>
          </div>

          {/* ROW 2: Overall Progress Horizontal Timeline Bar */}
          <div className="card-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-bold text-slate-500">Overall Progress</p>
                <p className="text-2xl font-black text-[#080d24] leading-tight">{overallPct}%</p>
              </div>
              <span className="text-xs font-extrabold text-slate-700">Target: {targetScore}</span>
            </div>

            <div className="relative pt-6 pb-1 px-2">
              {/* Track */}
              <div className="h-2.5 w-full rounded-full bg-slate-200/80 relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#8a6bfa] transition-all duration-700"
                  style={{ width: `${overallPct}%` }}
                />
                {/* Floating percentage badge */}
                <div
                  className="absolute -top-7 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#5b3df5] text-white text-[10.5px] font-extrabold shadow"
                  style={{ left: `${Math.min(96, Math.max(4, overallPct))}%` }}
                >
                  {overallPct}%
                </div>
                <span
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-[#5b3df5] shadow"
                  style={{ left: `${Math.min(98, Math.max(2, overallPct))}%` }}
                />
              </div>

              {/* 4 Milestone Anchors */}
              <div className="grid grid-cols-4 text-[11px] mt-4">
                <div>
                  <p className="font-extrabold text-[#080d24]">Day 0</p>
                  <p className="text-slate-500 font-semibold">Start ({score ?? 'N/A'})</p>
                </div>
                <div className="text-center">
                  <p className="font-extrabold text-[#4328c9]">Day 30</p>
                  <p className="text-[#5b3df5] font-semibold">Audit &amp; Organize</p>
                </div>
                <div className="text-center">
                  <p className="font-extrabold text-[#080d24]">Day 60</p>
                  <p className="text-slate-500 font-semibold">Reduce &amp; Build</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-[#080d24]">Day 90</p>
                  <p className="text-slate-500 font-semibold">Target ({targetScore})</p>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 3: Left Phase Tabs + Dynamic Action Plan | Right AI Recommendation + Score Projection */}
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            {/* Left 8 Columns */}
            <div className="lg:col-span-8 space-y-4">
              {/* 3 Phase Selector Tabs */}
              <div className="grid grid-cols-3 gap-3">
                {phaseTabs.map((t) => {
                  const Icon = t.icon;
                  const active = activePhase === t.key;
                  return (
                    <button
                      key={t.key}
                      onClick={() => setActivePhase(t.key)}
                      className={`rounded-2xl px-3 py-3 text-center flex flex-col items-center justify-center transition ${
                        active
                          ? 'bg-gradient-to-r from-[#5b3df5] to-[#7452ff] text-white shadow-[0_8px_20px_rgba(91,61,245,0.28)]'
                          : 'bg-white border border-slate-200/80 text-slate-800 hover:bg-indigo-50/50 shadow-card'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-sm font-black">
                        <Icon className="w-4 h-4" />
                        {t.title}
                      </span>
                      <span className={`text-[11px] font-semibold mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                        {t.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Action Plan Card */}
              <div className="card-surface p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="text-[17px] font-black text-[#080d24]">
                    Your {currentPhaseObj?.label?.replace(' Days', '-Day') || '30-Day'} Action Plan
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#eeebff] text-[#4328c9] text-[11px] font-extrabold">
                    {currentPhaseObj?.dayRange || 'Day 1 – Day 30'}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {(currentPhaseObj?.actions || []).map((action) => {
                    const Icon = ACTION_ICON_MAP[action.icon] || FileText;
                    const done = action.status === 'completed';
                    const hasInlineBar = !done && action.pct > 0 && action.pct < 100;
                    return (
                      <div key={action.id} className="py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-3.5">
                        {/* Completion Indicator */}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 ${
                            done
                              ? 'bg-[#16a34a] border-[#16a34a] text-white'
                              : action.status === 'action_needed'
                                ? 'border-rose-400 bg-rose-50'
                                : 'border-slate-300 bg-white'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>

                        {/* Icon Badge */}
                        <span className="w-10 h-10 rounded-xl bg-[#f1efff] text-[#5b3df5] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>

                        {/* Title + Subtitle */}
                        <div className="flex-1 min-w-[160px]">
                          <p className="text-[13.5px] font-extrabold text-[#080d24] leading-snug">{action.title}</p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">{action.subtitle}</p>
                        </div>

                        {/* Right Status / Progress / CTA */}
                        {done ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold shrink-0">
                            <Check className="w-3.5 h-3.5 stroke-[2.8]" /> Completed
                          </span>
                        ) : hasInlineBar ? (
                          <div className="flex items-center gap-2.5 shrink-0">
                            <div className="w-24 h-2 rounded-full bg-slate-200/80 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#7c5cf6]"
                                style={{ width: `${action.pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-black text-[#080d24] w-9 text-right">{action.pct}%</span>
                            <button
                              onClick={() => navigate(action.actionTo)}
                              className="px-3 py-1 rounded-xl bg-[#eeebff] hover:bg-[#e1dcff] text-[#4328c9] text-xs font-extrabold transition"
                            >
                              {action.actionLabel}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => navigate(action.actionTo)}
                            className="px-4 py-1.5 rounded-xl bg-[#eeebff] hover:bg-[#e1dcff] text-[#4328c9] text-xs font-extrabold shrink-0 transition"
                          >
                            {action.actionLabel}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 4 Columns: AI Recommendation + Score Projection */}
            <div className="lg:col-span-4 space-y-4">
              {/* AI Recommendation Card */}
              <div className="card-surface p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-[15.5px] font-black text-[#080d24] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#5b3df5]" /> AI Recommendation
                  </h3>
                  <button
                    onClick={() => loadProgram(true)}
                    disabled={refreshing}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f3f1ff] hover:bg-[#e7e3ff] text-[#4328c9] text-[11px] font-extrabold transition"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-[#f2efff] to-[#e9e6ff] border border-indigo-100/90 p-3.5 flex items-center gap-3">
                  <RobotAvatar className="w-16 h-16 shrink-0" />
                  <p className="text-[12.5px] font-semibold text-[#1e2438] leading-relaxed">
                    {program?.recommendation}
                  </p>
                </div>
              </div>

              {/* Illustrative Score Projection Card */}
              <div className="card-surface p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-[15.5px] font-black text-[#080d24] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#5b3df5]" /> Score Projection
                  </h3>
                  <span
                    title="Illustrative target trajectory only — actual bureau score changes are never guaranteed."
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold"
                  >
                    <Info className="w-3 h-3" /> Illustrative
                  </span>
                </div>

                {program?.scoreProjection?.length > 0 ? (
                  <>
                    <div className="flex justify-end mb-1">
                      <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#5b3df5] to-[#7452ff] text-white text-[11px] font-extrabold shadow-sm">
                        {targetScore} (90 Days)
                      </span>
                    </div>
                    <div className="h-[155px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={program.scoreProjection} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
                          <defs>
                            <linearGradient id="projFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6c4ff6" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#6c4ff6" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="label"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: '#475569', fontWeight: 700 }}
                          />
                          <YAxis
                            domain={['dataMin - 20', 'dataMax + 15']}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                          />
                          <Tooltip
                            contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                          />
                          <Area
                            type="monotone"
                            dataKey="score"
                            stroke="#5b3df5"
                            strokeWidth={2.8}
                            fill="url(#projFill)"
                            dot={{ r: 4, fill: '#ffffff', stroke: '#5b3df5', strokeWidth: 2.5 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-[10.5px] text-slate-400 font-medium mt-1 leading-snug">
                      Educational target path based on healthy habits — actual score changes are not guaranteed.
                    </p>
                  </>
                ) : (
                  <div className="py-6 text-center">
                    <p className="text-xs font-bold text-slate-700">No established credit score yet</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Upload a credit report in Credit Analyzer to view an illustrative target trajectory.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ChallengePage;
