import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  Paperclip,
  Zap,
  BarChart3,
  Calculator,
  CalendarClock,
  Target,
  ChevronRight,
  Info,
  TrendingUp,
  Layers,
  Rocket,
  Flag,
  User,
  Bot,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { RobotAvatar } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, getFirstName } from '../utils/formatters';

const TRY_ASKING = [
  { label: 'How to improve my credit score?', icon: TrendingUp, color: 'text-indigo-600' },
  { label: 'What is credit utilization?', icon: Layers, color: 'text-violet-600' },
  { label: 'Is it a good time to take a loan?', icon: Rocket, color: 'text-purple-600' },
  { label: 'Plan my financial goal', icon: Flag, color: 'text-indigo-500' },
];

const QUICK_ACTIONS = [
  { label: 'Analyze My Credit', to: '/analyzer', icon: BarChart3 },
  { label: 'Check EMI Affordability', to: '/apply-or-wait', icon: Calculator },
  { label: 'Simulate a Financial Event', to: '/risk-warning', icon: CalendarClock },
  { label: 'Get a Personalized Plan', to: '/goals', icon: Target },
];

const formatTime = (ts) => {
  const d = ts ? new Date(ts) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

/** Render bold inline **segments** cleanly without dangerouslySetInnerHTML */
const renderInlineBold = (text) => {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold text-[#080d24]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

/** Rich assistant message renderer matching purple numbered badges & highlight callouts */
const FormattedAssistantMessage = ({ content, kpis }) => {
  const lines = String(content || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const elements = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    elements.push(
      <ol key={`${keyPrefix}-list`} className="my-2.5 space-y-2.5">
        {listItems.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#6849ea] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              {idx + 1}
            </span>
            <span className="text-[13.5px] font-semibold leading-relaxed text-[#1e2438]">{renderInlineBold(item)}</span>
          </li>
        ))}
      </ol>
    );
    listItems = [];
  };

  lines.forEach((line, idx) => {
    const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
    } else {
      flushList(`l-${idx}`);
      const isCallout = /your tracked monthly emi|your current .*utilization|your current .*score/i.test(line);
      if (isCallout) {
        elements.push(
          <div
            key={`c-${idx}`}
            className="mt-3 p-3.5 rounded-xl bg-[#efebff] border border-indigo-200/80 flex items-center gap-3"
          >
            <span className="w-9 h-9 rounded-lg bg-white text-[#6849ea] shadow-sm flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4 stroke-[2.5]" />
            </span>
            <div className="text-[13.5px] font-bold leading-snug text-[#080d24]">{renderInlineBold(line)}</div>
          </div>
        );
      } else {
        elements.push(
          <p key={`p-${idx}`} className="text-[13.5px] font-semibold leading-relaxed text-[#0f172a] my-1.5">
            {renderInlineBold(line)}
          </p>
        );
      }
    }
  });
  flushList('end');

  // Show a helpful profile EMI strip if assistant didn't include one already and EMI exists
  const hasCallout = /your tracked monthly emi|your current .*utilization|your current .*score/i.test(content);
  if (!hasCallout && kpis?.monthlyEMI > 0 && /emi/i.test(content)) {
    elements.push(
      <div
        key="auto-emi-callout"
        className="mt-3 p-3.5 rounded-xl bg-[#efebff] border border-indigo-200/80 flex items-center gap-3"
      >
        <span className="w-9 h-9 rounded-lg bg-white text-[#6849ea] shadow-sm flex items-center justify-center shrink-0">
          <BarChart3 className="w-4 h-4 stroke-[2.5]" />
        </span>
        <div className="text-[13.5px] leading-snug">
          <p className="font-extrabold text-[#080d24]">
            Your tracked monthly EMI is approximately {formatINR(kpis.monthlyEMI)}.
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            {kpis.emiToIncomeRatio > 40
              ? 'This is above the recommended 40% of income guideline.'
              : 'This is within a healthy range based on your profile.'}
          </p>
        </div>
      </div>
    );
  }

  return <div>{elements}</div>;
};

export const AiCoachPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [messages, setMessages] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [input, setInput] = useState('');
  const [shareContext, setShareContext] = useState(true);
  const [sending, setSending] = useState(false);
  const chatScrollRef = useRef(null);
  const hasInteractedRef = useRef(false);

  const firstName = getFirstName(user?.name);

  useEffect(() => {
    Promise.all([api.get('/ai/history'), api.get('/credit/dashboard')])
      .then(([histRes, dashRes]) => {
        setMessages(histRes.data.messages || []);
        setKpis(dashRes.data.data?.kpis || null);
      })
      .catch(() => {
        showToast('Failed to load AI Coach data.', 'error');
      });
  }, []);

  useEffect(() => {
    if (!hasInteractedRef.current || !chatScrollRef.current) return;
    chatScrollRef.current.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, sending]);

  useEffect(() => {
    const q = params.get('q');
    if (q) setInput(q);
  }, [params]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;
    hasInteractedRef.current = true;
    setInput('');
    setSending(true);
    setMessages((prev) => [...prev, { role: 'user', content: clean, timestamp: new Date().toISOString() }]);
    try {
      const { data } = await api.post('/ai/chat', {
        message: clean,
        shareFinancialContext: shareContext,
      });
      setMessages(data.messages || []);
    } catch {
      showToast('AI Coach could not respond right now.', 'error');
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    try {
      await api.delete('/ai/history');
      setMessages([]);
      showToast('Conversation cleared.');
    } catch {
      showToast('Could not clear history.', 'error');
    }
  };

  const score = kpis?.creditScore ?? null;
  const scoreBadge =
    score === null
      ? { label: 'No History', cls: 'bg-slate-100 text-slate-600' }
      : score >= 750
        ? { label: 'Excellent', cls: 'bg-emerald-100 text-emerald-700' }
        : score >= 700
          ? { label: 'Good', cls: 'bg-emerald-100 text-emerald-700' }
          : score >= 650
            ? { label: 'Fair', cls: 'bg-amber-100 text-amber-700' }
            : { label: 'Low', cls: 'bg-rose-100 text-rose-700' };

  const util = Math.round(kpis?.creditUtilization ?? 0);
  const utilBadge =
    util > 50
      ? { label: 'High', cls: 'bg-amber-100 text-amber-800' }
      : util > 30
        ? { label: 'Medium', cls: 'bg-amber-50 text-amber-700' }
        : { label: 'Low', cls: 'bg-emerald-100 text-emerald-700' };

  return (
    <DashboardLayout>
      {/* Page Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#eeebff] text-[#6046eb] flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl sm:text-[28px] font-black text-[#080d24] tracking-tight leading-tight">AI Financial Coach</h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              Your personal credit &amp; finance advisor — get answers, insights, and action plans tailored to your
              profile.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer shadow-sm">
            <input
              type="checkbox"
              checked={shareContext}
              onChange={(e) => setShareContext(e.target.checked)}
              className="rounded border-slate-300 text-[#6046eb]"
            />
            Profile context
          </label>
          {messages.length > 0 && (
            <button
              onClick={clearHistory}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition shadow-sm"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Interactive Chat Window (fixed stable viewport height) */}
        <div className="lg:col-span-8 xl:col-span-9 card-surface flex flex-col h-[640px] max-h-[calc(100vh-195px)] overflow-hidden">
          {/* Scrollable Message Thread */}
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
            {/* Permanent Friendly Greeting Bubble */}
            <div className="flex flex-col items-start max-w-2xl">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ede9fe] to-[#d8d3ff] text-[#6046eb] flex items-center justify-center shrink-0 shadow-sm border border-indigo-200/70">
                  <Bot className="w-5 h-5" />
                </span>
                <div className="rounded-2xl rounded-tl-md bg-[#f5f5fc] border border-slate-100 px-5 py-3.5 text-[13.5px] font-semibold text-[#1e2438] leading-relaxed space-y-1.5">
                  <p className="font-extrabold text-[#080d24]">Hi {firstName}! 👋</p>
                  <p>I&apos;m <strong className="font-extrabold text-[#080d24]">CreditWise AI</strong>, your financial coach.</p>
                  <p>
                    I can help you understand your credit score, manage EMIs, reduce debt, plan goals, and build a
                    stronger financial profile.
                  </p>
                  <p className="font-bold text-[#080d24]">What would you like to know today?</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 mt-1.5 ml-12">Just now</span>
            </div>

            {/* Dynamic Conversation Messages */}
            {messages.map((m, idx) =>
              m.role === 'user' ? (
                <div key={idx} className="flex flex-col items-end">
                  <div className="flex items-center gap-2.5 max-w-[85%]">
                    <div className="rounded-2xl rounded-tr-md bg-[#e5e0ff] text-[#281b63] px-4 py-2.5 text-[13.5px] font-semibold shadow-sm">
                      {m.content}
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#ded8ff] text-[#5b46e8] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 mr-11">{formatTime(m.timestamp)}</span>
                </div>
              ) : (
                <div key={idx} className="flex flex-col items-start max-w-2xl">
                  <div className="flex items-start gap-3 w-full">
                    <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ede9fe] to-[#d8d3ff] text-[#6046eb] flex items-center justify-center shrink-0 shadow-sm border border-indigo-200/70">
                      <Bot className="w-5 h-5" />
                    </span>
                    <div className="flex-1 rounded-2xl rounded-tl-md bg-[#f5f5fc] border border-slate-100 px-5 py-4">
                      <FormattedAssistantMessage content={m.content} kpis={kpis} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 ml-12 text-[11px] text-slate-400">
                    <span>{formatTime(m.timestamp)}</span>
                    {m.source && (
                      <span>• {m.source === 'gemini' ? 'Google Gemini' : 'Verified Guide'}</span>
                    )}
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ede9fe] to-[#d8d3ff] text-[#6046eb] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </span>
                <div className="rounded-2xl bg-[#f5f5fc] border border-slate-100 px-4 py-3 text-xs text-slate-500 animate-pulse">
                  Preparing guidance based on your profile...
                </div>
              </div>
            )}
          </div>

          {/* Try Asking Chips Strip */}
          <div className="px-4 sm:px-5 pt-3 pb-2 border-t border-slate-100/90 bg-white flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4c34d6] mr-1">
              <Sparkles className="w-3.5 h-3.5" /> Try asking
            </span>
            {TRY_ASKING.map((chip) => {
              const Icon = chip.icon;
              return (
                <button
                  key={chip.label}
                  onClick={() => sendMessage(chip.label)}
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f4f3ff] hover:bg-[#e9e6ff] border border-indigo-100/90 text-[11.5px] font-bold text-[#141a33] transition disabled:opacity-60"
                >
                  <Icon className={`w-3.5 h-3.5 ${chip.color}`} />
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Bottom Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3.5 sm:px-5 sm:pb-4 bg-white"
          >
            <div className="flex items-center gap-2.5 p-1.5 pl-3.5 rounded-2xl border border-slate-200 bg-white shadow-sm focus-within:border-[#6849ea] focus-within:ring-2 focus-within:ring-[#6849ea]/15 transition">
              <button
                type="button"
                onClick={() => navigate('/analyzer')}
                title="Upload a credit report PDF in Credit Analyzer"
                className="text-slate-400 hover:text-[#6046eb] transition shrink-0"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about credit score, EMIs, loans, or financial planning..."
                className="flex-1 text-sm outline-none text-slate-800 placeholder:text-slate-400 bg-transparent py-1.5"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5f43f3] to-[#745cf2] hover:brightness-105 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition shrink-0"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </div>
          </form>
        </div>

        {/* Right: Coach Promo Card + Quick Actions + Your Insights */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          {/* Mascot Banner Card */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-[#ece8ff] via-[#e2e0ff] to-[#d6d4ff] border border-indigo-200/60 shadow-card flex items-center gap-3.5">
            <RobotAvatar className="w-[74px] h-[74px] shrink-0" />
            <div className="min-w-0">
              <p className="text-[12px] font-extrabold text-[#1e2438] leading-none">Your</p>
              <h2 className="text-[18px] font-black text-[#080d24] leading-tight mt-0.5">
                AI Financial <br /> Coach
              </h2>
              <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold border border-emerald-200/70">
                Available 24 × 7
              </span>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card-surface p-4">
            <h3 className="text-[15.5px] font-black text-[#080d24] flex items-center gap-2 mb-3 px-1">
              <Zap className="w-4 h-4 text-[#6046eb] fill-[#6046eb]" /> Quick Actions
            </h3>
            <div className="space-y-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => navigate(action.to)}
                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50/70 hover:bg-[#f2efff] border border-slate-100 hover:border-indigo-200/80 text-left transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#eeebff] text-[#6046eb] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[13px] font-extrabold text-[#141a33] truncate">{action.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6046eb] group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Your Insights Card (live from /api/credit/dashboard) */}
          <div className="card-surface p-4">
            <div className="flex items-center gap-1.5 mb-3 px-1">
              <BarChart3 className="w-4 h-4 text-[#6046eb]" />
              <h3 className="text-[15.5px] font-black text-[#080d24]">Your Insights</h3>
              <span
                title="Live snapshot pulled from your analyzed profile and tracked EMIs."
                className="text-slate-400 cursor-help"
              >
                <Info className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="divide-y divide-slate-100 px-1 text-[13px]">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-700 font-bold">Credit Score</span>
                <div className="flex items-center gap-2">
                  {score !== null && <span className="font-black text-[#080d24]">{score}</span>}
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${scoreBadge.cls}`}>
                    {scoreBadge.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-700 font-bold">Credit Utilization</span>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#080d24]">{util}%</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${utilBadge.cls}`}>
                    {utilBadge.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-700 font-bold">Monthly EMI</span>
                <span className="font-black text-[#080d24]">{formatINR(kpis?.monthlyEMI || 0)}</span>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-700 font-bold">Active Loans</span>
                <span className="font-black text-[#080d24]">{kpis?.activeLoans ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AiCoachPage;
