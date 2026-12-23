import { useState } from 'react';
import { BookOpen, CheckCircle2, Info, ShieldCheck, ArrowRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { HealthRing } from '../components/CreditGauge';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const LESSONS = [
  {
    title: 'What is a Credit Score?',
    body: 'A credit score (typically 300–900 in India) summarizes your repayment track record for lenders. If you have never used a credit card or loan, you simply have "No established credit history" — not a bad score.',
  },
  {
    title: 'How Do Credit Cards Work?',
    body: 'A credit card provides a short-term revolving line of credit up to your assigned limit. Pay the FULL statement balance by the due date to generally avoid interest charges.',
  },
  {
    title: 'What is an EMI?',
    body: 'An Equated Monthly Installment (EMI) is a fixed amount paid each month toward a loan, combining principal and interest over a chosen tenure.',
  },
  {
    title: 'Why Repayment History Matters',
    body: 'Consistently paying bills and EMIs on time is one of the strongest signals of reliability. Even one missed payment can trigger late fees and stay on your report.',
  },
  {
    title: 'Common Beginner Mistakes',
    body: 'Avoid paying only the minimum due, spending close to 100% of your limit, or applying for multiple cards at once.',
  },
  {
    title: 'Smart First Credit Habits',
    body: 'Start with one low-fee or secured card, spend less than 30% of the limit on planned expenses, set reminders, and pay in full every month.',
  },
];

export const FirstCreditPathPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    monthlyIncome: 25000,
    monthlyExpenses: 12000,
    existingEMI: 0,
    savings: 30000,
    employmentType: 'salaried',
  });
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [completedLessons, setCompletedLessons] = useState([]);

  const submitAssessment = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/credit/assessment', {
        ...form,
        hasCreditHistory: false,
      });
      setAssessment(data.assessment);
      showToast('Financial readiness assessment saved!');
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not run assessment.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleLesson = (idx) => {
    setCompletedLessons((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-bold mb-2">
          <BookOpen className="w-3.5 h-3.5" /> Journey B — Beginner Onboarding
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">First Credit Path</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          No credit history yet? Build strong financial readiness and learn responsible credit habits — with zero fake credit scores.
        </p>
      </div>

      {/* Honest No Credit History Banner */}
      <div className="rounded-2xl p-4 mb-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#19e8e8] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold">Credit Status: No established credit history</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Instead of inventing a bureau score, we measure your financial readiness below using your real cash flow and savings.
            </p>
          </div>
        </div>
      </div>

      {/* Readiness Assessment */}
      <div className="grid lg:grid-cols-12 gap-5 mb-6">
        <form onSubmit={submitAssessment} className="lg:col-span-6 card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Financial Readiness Assessment</h2>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {[
              { k: 'monthlyIncome', label: 'Monthly Income / Allowance (₹)' },
              { k: 'monthlyExpenses', label: 'Essential Monthly Expenses (₹)' },
              { k: 'existingEMI', label: 'Existing Monthly EMIs (₹)' },
              { k: 'savings', label: 'Current Emergency Savings (₹)' },
            ].map((f) => (
              <div key={f.k}>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{f.label}</label>
                <input
                  type="number"
                  min={0}
                  value={form[f.k]}
                  onChange={(e) => setForm({ ...form, [f.k]: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Profile Type</label>
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="salaried">Salaried</option>
              <option value="student">Student</option>
              <option value="self_employed">Self-Employed</option>
              <option value="freelancer">Freelancer</option>
              <option value="other">Other</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold flex items-center justify-center gap-2"
          >
            {loading ? 'Evaluating...' : 'Assess My Credit Readiness'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="lg:col-span-6 card-surface p-6 flex flex-col justify-center">
          {assessment ? (
            <div>
              <div className="flex items-center gap-5 mb-4">
                <HealthRing value={assessment.readinessScore} size={110} />
                <div>
                  <span className="text-[11px] font-bold uppercase text-iris-600">Readiness Index (Not a Bureau Score)</span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{assessment.readinessLabel}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Monthly Surplus: <strong>{formatINR(assessment.monthlyBuffer)}</strong> • Savings Buffer:{' '}
                    <strong>{assessment.emergencyMonthsCovered} mo</strong>
                  </p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                {assessment.insights.map((ins, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{ins}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-center py-6">
              <Info className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">Complete the form to get your readiness index</p>
              <p className="text-xs text-slate-500 mt-1">
                We analyze your monthly buffer, savings coverage, and existing commitments.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Beginner Lessons */}
      <h2 className="text-lg font-extrabold text-slate-900 mb-3">
        Essential Credit Basics ({completedLessons.length}/{LESSONS.length} read)
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LESSONS.map((lesson, idx) => {
          const read = completedLessons.includes(idx);
          return (
            <div
              key={lesson.title}
              onClick={() => toggleLesson(idx)}
              className={`cursor-pointer card-surface p-5 border-2 transition ${
                read ? 'border-emerald-300 bg-emerald-50/40' : 'border-transparent hover:border-indigo-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-slate-900">{lesson.title}</h3>
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${read ? 'text-emerald-500' : 'text-slate-200'}`} />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{lesson.body}</p>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
};

export default FirstCreditPathPage;
