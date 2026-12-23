import { useEffect, useRef, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Upload,
  Pencil,
  Layers,
  CloudUpload,
  ShieldCheck,
  Check,
  CheckCircle2,
  AlertCircle,
  Info,
  CreditCard,
  Wallet,
  PieChart as PieIcon,
  Landmark,
  Search,
  CalendarClock,
  Sparkles,
  Target,
  Trash2,
  Lock,
  FileText,
  Clock,
  Share2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { CreditScoreGauge } from '../components/CreditGauge';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, formatDateShort } from '../utils/formatters';

const DEFAULT_TREND = [
  { month: 'Jul', score: 702 },
  { month: 'Aug', score: 700 },
  { month: 'Sep', score: 704 },
  { month: 'Oct', score: 708 },
  { month: 'Nov', score: 713 },
  { month: 'Dec', score: 720 },
];

const SCORE_WEIGHTS = [
  { label: 'Payment History', pct: 35, barColor: 'bg-[#22c55e]', icon: FileText, iconBg: 'bg-indigo-50 text-indigo-600' },
  { label: 'Credit Utilization', pct: 30, barColor: 'bg-[#6d4aff]', icon: PieIcon, iconBg: 'bg-purple-50 text-purple-600' },
  { label: 'Credit Age', pct: 15, barColor: 'bg-[#9b8cf8]', icon: Clock, iconBg: 'bg-violet-50 text-violet-600' },
  { label: 'Credit Mix', pct: 10, barColor: 'bg-[#b7adf9]', icon: Share2, iconBg: 'bg-blue-50 text-blue-600' },
  { label: 'New Enquiries', pct: 10, barColor: 'bg-[#c4bbf9]', icon: Search, iconBg: 'bg-indigo-50 text-indigo-500' },
];

const DONUT_COLORS = ['#5b46e8', '#c7c0fa'];

export const CreditAnalyzerPage = () => {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [tab, setTab] = useState('upload');
  const [consent, setConsent] = useState(true);
  const [demoProfiles, setDemoProfiles] = useState([]);
  const [reports, setReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [checkedActions, setCheckedActions] = useState({ 0: true });

  const [manual, setManual] = useState({
    creditScore: '',
    creditLimit: 50000,
    outstandingBalance: 30000,
    recentEnquiries: 2,
    missedPayments: 0,
    activeLoans: 1,
    monthlyIncome: 30000,
    monthlyEMI: 8000,
  });

  const loadData = async () => {
    try {
      const [demoRes, repRes] = await Promise.all([
        api.get('/credit/demo-profiles'),
        api.get('/credit/reports'),
      ]);
      setDemoProfiles(demoRes.data.profiles || []);
      const list = repRes.data.reports || [];
      setReports(list);
      setActiveReport(list[0] || null);
    } catch {
      showToast('Failed to load credit analyzer.', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLoadDemo = async (profileId) => {
    if (!consent) {
      showToast('Please confirm consent before analyzing data.', 'error');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/credit/load-demo', { profileId, userConsented: true });
      setActiveReport(data.report);
      showToast('Simulated demo report analyzed!');
      await loadData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not load demo report.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadPdf = async (selectedFile) => {
    const targetFile = selectedFile || file;
    if (!targetFile) return showToast('Please select a PDF credit report.', 'error');
    if (!consent) return showToast('Please confirm consent before processing the file.', 'error');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('report', targetFile);
      fd.append('userConsented', 'true');
      const { data } = await api.post('/credit/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setActiveReport(data.report);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      showToast(data.extracted?.extractionNote || 'PDF report analyzed.');
      await loadData();
    } catch (error) {
      showToast(error.response?.data?.message || 'PDF upload failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleManualAnalyze = async (e) => {
    e.preventDefault();
    if (!consent) return showToast('Please confirm consent before analyzing data.', 'error');
    setLoading(true);
    try {
      const { data } = await api.post('/credit/analyze', manual);
      setActiveReport(data.report);
      showToast('Credit summary analyzed!');
      await loadData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Analysis failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReport = async (id) => {
    try {
      await api.delete(`/credit/report/${id}`);
      showToast('Report securely deleted.');
      await loadData();
    } catch {
      showToast('Could not delete report.', 'error');
    }
  };

  const toggleAction = (idx) => {
    setCheckedActions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Derive display values strictly from active report (no invented numbers when absent)
  const hasReport = Boolean(activeReport);
  const isDemo = activeReport?.reportType === 'SIMULATED_DEMO';
  const creditLimit = activeReport?.creditLimit ?? 0;
  const outstandingBalance = activeReport?.outstandingBalance ?? 0;
  const availableLimit = Math.max(0, creditLimit - outstandingBalance);
  const utilization = Number(activeReport?.creditUtilization ?? 0);
  const utilDisplay = Number.isInteger(utilization) ? `${utilization}%` : `${utilization.toFixed(1)}%`;
  const activeLoans = activeReport?.activeLoans ?? 0;
  const recentEnquiries = activeReport?.recentEnquiries ?? 0;
  const missedPayments = activeReport?.missedPayments ?? 0;
  const score = activeReport?.creditScore ?? null;
  const scoreChange = activeReport?.scoreChangeLastMonth ?? null;
  const hasTrendHistory = (activeReport?.scoreHistory?.length || 0) >= 2;
  const scoreHistory = hasTrendHistory ? activeReport.scoreHistory : [];

  const scoreLabel =
    score === null
      ? 'No Score'
      : score >= 750
        ? 'Excellent'
        : score >= 700
          ? 'Good'
          : score >= 650
            ? 'Fair'
            : 'Needs Work';

  const utilPill =
    utilization > 50
      ? { label: 'High', cls: 'bg-rose-100 text-rose-600' }
      : utilization > 30
        ? { label: 'Medium', cls: 'bg-amber-100 text-amber-700' }
        : { label: 'Low', cls: 'bg-emerald-100 text-emerald-700' };

  const donutData =
    creditLimit > 0
      ? [
          { name: 'Used Balance', value: outstandingBalance },
          { name: 'Available Limit', value: availableLimit },
        ]
      : [
          { name: 'Used Balance', value: 0 },
          { name: 'Available Limit', value: 1 },
        ];

  // Deterministic AI Insights grounded in activeReport
  const insights = hasReport
    ? [
        missedPayments === 0
          ? {
              type: 'success',
              text: 'You have a good payment history with no missed payments.',
            }
          : {
              type: 'warning',
              text: `${missedPayments} missed payment(s) detected. Timely future payments are essential.`,
            },
        utilization > 30
          ? {
              type: 'warning',
              text: `Your credit utilization (${utilization}%) is above the recommended 30%.`,
            }
          : {
              type: 'success',
              text: `Your credit utilization (${utilization}%) is within the healthy 30% benchmark.`,
            },
        recentEnquiries >= 2
          ? {
              type: 'info',
              text: `You have ${recentEnquiries} recent credit enquiries, which may have a short-term impact.`,
            }
          : {
              type: 'success',
              text: `Low recent credit enquiry activity (${recentEnquiries}) helps keep your profile steady.`,
            },
      ]
    : [
        {
          type: 'info',
          text: 'Upload your credit report PDF, enter values manually, or load a simulated profile to generate personalized insights.',
        },
      ];

  // Deterministic Recommended Actions derived from activeReport
  const recommendedActions = hasReport
    ? [
        utilization > 30
          ? `Reduce your outstanding balance to bring utilization below 30% (target ≤ ${formatINR(Math.round(creditLimit * 0.3))}).`
          : 'Keep your credit card utilization comfortably below 30%.',
        recentEnquiries >= 2
          ? 'Avoid multiple credit applications in a short period.'
          : 'Continue spacing out new loan or card applications thoughtfully.',
        missedPayments > 0
          ? 'Prioritize clearing overdue dues and enable payment reminders immediately.'
          : 'Maintain timely payments for all your credit accounts.',
      ]
    : [
        'Upload a legally obtained credit report PDF or select a Simulated Profile.',
        'Review your credit utilization against the recommended 30% threshold.',
        'Set up EMI & credit card due-date reminders.',
      ];

  return (
    <DashboardLayout>
      {/* Page Title */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight">
            AI Credit Health Analyzer
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload your credit report, analyze key factors, and get personalized insights to improve your credit score.
          </p>
        </div>
        {isDemo && (
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold">
            <Info className="w-3.5 h-3.5" /> SIMULATED DEMO
          </span>
        )}
      </div>

      {/* Segmented Pill Tabs matching design */}
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        {[
          { id: 'upload', label: 'Upload Report', icon: Upload },
          { id: 'manual', label: 'Manual Entry', icon: Pencil },
          { id: 'demo', label: 'Simulated Profile', icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold flex items-center gap-2 transition ${
                active
                  ? 'bg-gradient-to-r from-[#5b46e8] to-[#745cf2] text-white shadow-[0_6px_16px_rgba(91,70,232,0.3)]'
                  : 'bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Top Split Card: Upload / Manual / Simulated + "Your Data is Safe" */}
      <div className="card-surface p-4 sm:p-5 mb-4">
        <div className="grid lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Action Zone */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {tab === 'upload' && (
              <div className="h-full rounded-2xl border-2 border-dashed border-indigo-200/90 bg-white px-5 py-5 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-[#6d4aff] flex items-center justify-center shrink-0">
                  <CloudUpload className="w-9 h-9" />
                </div>
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <h2 className="text-[16px] font-extrabold text-slate-900">Upload Your Credit Report</h2>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-1 leading-relaxed">
                    Upload a credit report PDF from any authorized bureau (e.g., CIBIL, Experian, Equifax).
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const chosen = e.target.files?.[0] || null;
                        setFile(chosen);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5b46e8] to-[#745cf2] hover:brightness-105 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {file ? 'Change File' : 'Choose File'}
                    </button>
                    {file ? (
                      <button
                        type="button"
                        onClick={() => handleUploadPdf(file)}
                        disabled={loading}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-60"
                      >
                        {loading ? 'Analyzing...' : `Analyze "${file.name.slice(0, 18)}${file.name.length > 18 ? '…' : ''}"`}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">PDF only • Max 10 MB</span>
                    )}
                  </div>
                  <label className="mt-3 inline-flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="rounded border-slate-300 text-[#5b46e8]"
                    />
                    <span>I consent to read-only analysis (no PAN/Aadhaar/PINs required).</span>
                  </label>
                </div>
              </div>
            )}

            {tab === 'manual' && (
              <form onSubmit={handleManualAnalyze} className="rounded-2xl border border-indigo-100 bg-slate-50/60 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { k: 'creditScore', label: 'Score (optional)', placeholder: '300-900' },
                  { k: 'creditLimit', label: 'Total Limit (₹)' },
                  { k: 'outstandingBalance', label: 'Outstanding (₹)' },
                  { k: 'recentEnquiries', label: 'Enquiries' },
                  { k: 'missedPayments', label: 'Missed Pmts' },
                  { k: 'activeLoans', label: 'Active Loans' },
                  { k: 'monthlyIncome', label: 'Income (₹)' },
                  { k: 'monthlyEMI', label: 'Monthly EMI (₹)' },
                ].map((field) => (
                  <div key={field.k}>
                    <label className="block text-[10.5px] font-bold text-slate-600 mb-1">{field.label}</label>
                    <input
                      type="number"
                      placeholder={field.placeholder || '0'}
                      value={manual[field.k]}
                      onChange={(e) => setManual({ ...manual, [field.k]: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-[#5b46e8]"
                    />
                  </div>
                ))}
                <div className="col-span-2 sm:col-span-4 flex items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="rounded border-slate-300 text-[#5b46e8]"
                    />
                    Consent to analyze
                  </label>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5b46e8] to-[#745cf2] text-white text-xs font-bold"
                  >
                    {loading ? 'Analyzing...' : 'Analyze Metrics'}
                  </button>
                </div>
              </form>
            )}

            {tab === 'demo' && (
              <div className="grid sm:grid-cols-2 gap-3 h-full">
                {demoProfiles.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-indigo-100 bg-slate-50/70 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold mb-1.5">
                        SIMULATED DEMO
                      </span>
                      <h3 className="text-xs font-bold text-slate-900 leading-snug">{p.label}</h3>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Demo score {p.creditScore} • {p.creditUtilization}% utilization
                      </p>
                    </div>
                    <button
                      onClick={() => handleLoadDemo(p.id)}
                      disabled={loading}
                      className="mt-3 py-2 rounded-xl bg-gradient-to-r from-[#5b46e8] to-[#745cf2] text-white text-xs font-bold hover:brightness-105 disabled:opacity-60"
                    >
                      {loading ? 'Loading...' : 'Analyze Demo Profile'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right "Your Data is Safe" Card */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#f2f1ff] via-[#f0efff] to-[#e7e5ff] border border-indigo-100/90 p-5 flex flex-col justify-center">
            <div className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 opacity-[0.12] text-[#5b46e8]">
              <div className="relative">
                <ShieldCheck className="w-36 h-36 stroke-[1.4]" />
                <Lock className="w-10 h-10 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-[15.5px] font-extrabold text-slate-900 flex items-center gap-2 mb-3">
                <ShieldCheck className="w-5 h-5 text-[#5b46e8]" /> Your Data is Safe
              </h3>
              <ul className="space-y-2.5 text-[13px] font-medium text-slate-700">
                {[
                  'Secure & encrypted upload',
                  'Read-only analysis (no changes to your report)',
                  'Used only to generate insights',
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 stroke-[2.8] shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Your Credit Score + Trend Chart | Credit Summary */}
      <div className="grid lg:grid-cols-12 gap-4 mb-4">
        {/* Your Credit Score */}
        <div className="lg:col-span-7 card-surface p-5 flex flex-col">
          <div className="flex items-center gap-1.5 mb-2">
            <h2 className="text-[16px] font-extrabold text-slate-900">Your Credit Score</h2>
            <span
              title={
                hasReport
                  ? isDemo
                    ? 'Simulated demo credit score — not an official bureau report.'
                    : 'Score sourced from your uploaded or entered report.'
                  : 'No report loaded yet.'
              }
              className="text-slate-400 cursor-help"
            >
              <Info className="w-4 h-4" />
            </span>
          </div>

          <div className="flex-1 flex items-center">
          {hasReport && score !== null ? (
            <div className="w-full grid sm:grid-cols-12 gap-5 items-center pt-1">
              <div className="sm:col-span-6 flex justify-center">
                <CreditScoreGauge score={score} label={scoreLabel} size={285} />
              </div>
              <div className="sm:col-span-6">
                {hasTrendHistory ? (
                  <>
                    <div className="flex items-center gap-2.5 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          (scoreChange ?? 0) >= 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {(scoreChange ?? 0) >= 0 ? '▲ +' : '▼ '}
                        {scoreChange ?? 0} pts
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">vs last month</span>
                    </div>
                    <div className="h-[195px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={scoreHistory} margin={{ top: 26, right: 18, left: 18, bottom: 2 }}>
                          <defs>
                            <linearGradient id="analyzerScoreFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#7c5cf6" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#7c5cf6" stopOpacity={0.03} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12, fill: '#475569', fontWeight: 700 }}
                          />
                          <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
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
                            stroke="#6849ea"
                            strokeWidth={3}
                            fill="url(#analyzerScoreFill)"
                            dot={{ r: 4, fill: '#ffffff', stroke: '#6849ea', strokeWidth: 2.5 }}
                            label={({ x, y, value, index }) =>
                              index === 0 || index === scoreHistory.length - 1 ? (
                                <text
                                  x={x}
                                  y={y - 11}
                                  textAnchor="middle"
                                  fill="#080d24"
                                  fontSize={12}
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
                  </>
                ) : (
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-center sm:text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#5b46e8] text-[11px] font-bold mb-2">
                      Single Report Snapshot
                    </span>
                    <p className="text-sm font-bold text-slate-800">{activeReport?.bureau || 'Uploaded Report'}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      This PDF contains a single score reading ({score} / 900). Upload future monthly reports to build
                      your score trend chart.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
              <CreditScoreGauge score={null} size={190} />
              <div>
                <p className="text-sm font-bold text-slate-800">No credit score loaded yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
                  Upload a credit report PDF, enter your metrics manually, or switch to the Simulated Profile tab to preview the full analysis.
                </p>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Credit Summary */}
        <div className="lg:col-span-5 card-surface p-5">
          <div className="flex items-center gap-1.5 mb-3">
            <h2 className="text-[16px] font-extrabold text-slate-900">Credit Summary</h2>
            <Info className="w-4 h-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                label: 'Total Credit Limit',
                value: formatINR(creditLimit),
                icon: CreditCard,
                iconCls: 'bg-indigo-100 text-indigo-600',
              },
              {
                label: 'Outstanding Balance',
                value: formatINR(outstandingBalance),
                icon: Wallet,
                iconCls: 'bg-amber-100 text-amber-600',
              },
              {
                label: 'Credit Utilization',
                value: utilDisplay,
                badge: hasReport ? utilPill : null,
                icon: PieIcon,
                iconCls: 'bg-violet-100 text-violet-600',
              },
              {
                label: 'Active Loans',
                value: activeLoans,
                icon: Landmark,
                iconCls: 'bg-slate-100 text-slate-700',
              },
              {
                label: 'Recent Enquiries (Last 3 Months)',
                value: recentEnquiries,
                icon: Search,
                iconCls: 'bg-purple-100 text-purple-600',
              },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${row.iconCls}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[13px] font-medium text-slate-700 truncate">{row.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[14px] font-extrabold text-slate-900">{row.value}</span>
                    {row.badge && (
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${row.badge.cls}`}>
                        {row.badge.label}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Debt / Limit Breakdown | Key Factors Affecting Your Score */}
      <div className="grid lg:grid-cols-12 gap-4 mb-4">
        {/* Debt / Limit Breakdown Donut */}
        <div className="lg:col-span-5 card-surface p-5">
          <h2 className="text-[16px] font-extrabold text-slate-900 mb-3">Debt / Limit Breakdown</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={76}
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                  >
                    {donutData.map((_, idx) => (
                      <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => (creditLimit > 0 ? formatINR(val) : 'No limit data')} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-slate-900 leading-none">{utilDisplay}</span>
                <span className="text-[11px] font-semibold text-slate-500 mt-1">Utilization</span>
              </div>
            </div>

            <div className="flex-1 space-y-4 w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[13px] font-medium text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-[#5b46e8]" /> Used Balance
                </span>
                <span className="text-[14px] font-extrabold text-slate-900">{formatINR(outstandingBalance)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[13px] font-medium text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-[#c7c0fa]" /> Available Limit
                </span>
                <span className="text-[14px] font-extrabold text-slate-900">{formatINR(availableLimit)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Factors Affecting Your Score */}
        <div className="lg:col-span-7 card-surface p-5">
          <div className="flex items-center gap-1.5 mb-4">
            <h2 className="text-[16px] font-extrabold text-slate-900">Key Factors Affecting Your Score</h2>
            <span
              title="Indicative general weights commonly discussed in credit education. Actual bureau formulas are proprietary."
              className="text-slate-400 cursor-help"
            >
              <Info className="w-4 h-4" />
            </span>
          </div>

          <div className="space-y-3.5">
            {SCORE_WEIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-5 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[13px] font-semibold text-slate-700 truncate">{item.label}</span>
                  </div>
                  <div className="col-span-5 sm:col-span-6">
                    <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.barColor} transition-all duration-700`}
                        style={{ width: `${Math.min(100, item.pct * 1.9)}%` }}
                      />
                    </div>
                  </div>
                  <div className="col-span-2 text-right text-[13px] font-bold text-slate-800">{item.pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 4: AI Insights | Recommended Actions */}
      <div className="grid lg:grid-cols-12 gap-4 mb-5">
        {/* AI Insights */}
        <div className="lg:col-span-6 card-surface p-5">
          <h2 className="text-[16px] font-extrabold text-slate-900 flex items-center gap-2 mb-3.5">
            <Sparkles className="w-5 h-5 text-[#5b46e8]" /> AI Insights
          </h2>
          <div className="space-y-3">
            {insights.map((ins, i) => {
              const iconEl =
                ins.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : ins.type === 'warning' ? (
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
                );
              return (
                <div key={i} className="flex items-start gap-3 text-[13px] text-slate-700 leading-relaxed">
                  {iconEl}
                  <span>{ins.text}</span>
                </div>
              );
            })}
            {activeReport?.aiSummary && (
              <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Summary: </strong>
                {activeReport.aiSummary}
              </div>
            )}
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="lg:col-span-6 card-surface p-5">
          <h2 className="text-[16px] font-extrabold text-slate-900 flex items-center gap-2 mb-3.5">
            <Target className="w-5 h-5 text-[#5b46e8]" /> Recommended Actions
          </h2>
          <div className="space-y-3">
            {recommendedActions.map((act, idx) => {
              const checked = Boolean(checkedActions[idx]);
              return (
                <button
                  key={idx}
                  onClick={() => toggleAction(idx)}
                  className="w-full flex items-start gap-3 text-left group"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border transition ${
                      checked
                        ? 'bg-[#5b46e8] border-[#5b46e8] text-white'
                        : 'bg-white border-slate-300 group-hover:border-[#5b46e8]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span className={`text-[13px] leading-relaxed ${checked ? 'text-slate-800 font-medium' : 'text-slate-700'}`}>
                    {act}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Extracted Reported Accounts Table */}
      {activeReport?.accounts?.length > 0 && (
        <div className="card-surface p-5 mb-5 overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#5b46e8]" /> Extracted Credit Accounts ({activeReport.accounts.length})
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">{activeReport.bureau}</span>
          </div>
          <table className="w-full text-sm min-w-[540px]">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="py-2 pr-3 font-bold">Account Type</th>
                <th className="py-2 pr-3 font-bold">Institution</th>
                <th className="py-2 pr-3 font-bold">Status</th>
                <th className="py-2 pr-3 text-right font-bold">Limit</th>
                <th className="py-2 text-right font-bold">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeReport.accounts.map((acc, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{acc.accountType}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{acc.lender}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                        acc.status === 'overdue'
                          ? 'bg-rose-100 text-rose-700'
                          : acc.status === 'closed'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {acc.status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-slate-800">{formatINR(acc.creditLimit)}</td>
                  <td className="py-2.5 text-right font-extrabold text-slate-900">
                    {formatINR(acc.outstandingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Saved Reports History (compact below the main view) */}
      {reports.length > 0 && (
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-slate-500" /> Saved Report History
            </h3>
            <span className="text-[11px] text-slate-500">{reports.length} report(s)</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {reports.map((r) => (
              <div
                key={r._id}
                className={`flex items-center justify-between p-3 rounded-xl border transition ${
                  activeReport?._id === r._id
                    ? 'bg-indigo-50/70 border-indigo-200'
                    : 'bg-slate-50/80 border-slate-100 hover:border-slate-200'
                }`}
              >
                <button onClick={() => setActiveReport(r)} className="text-left flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{r.bureau}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {formatDateShort(r.createdAt)} • {r.creditUtilization}% util • Score {r.creditScore ?? 'N/A'}
                  </p>
                </button>
                <button
                  onClick={() => handleDeleteReport(r._id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Securely delete report"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CreditAnalyzerPage;
