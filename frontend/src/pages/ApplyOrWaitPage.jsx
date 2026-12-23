import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Info,
  Clock,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

export const ApplyOrWaitPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    loanAmount: 500000,
    loanType: 'Home Loan',
    monthlyIncome: 45000,
    existingEMI: 0,
    creditUtilization: 0,
    recentEnquiries: 0,
    hasOverduePayments: false,
    interestRatePercent: 9.5,
    tenureMonths: 60,
  });
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const evaluate = async (payload = form) => {
    setLoading(true);
    try {
      const { data } = await api.post('/loan-readiness/evaluate', payload);
      setResult(data.results);
    } catch (error) {
      showToast(error.response?.data?.message || 'Evaluation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const syncFromProfile = async (notify = false) => {
    try {
      const res = await api.get('/credit/dashboard');
      const dash = res.data?.data;
      const kpis = dash?.kpis || {};
      const report = dash?.report;
      const assessment = dash?.assessment;

      const nextForm = {
        loanAmount: 500000,
        loanType: 'Home Loan',
        monthlyIncome: assessment?.monthlyIncome > 0 ? assessment.monthlyIncome : 45000,
        existingEMI: Number(kpis.monthlyEMI || 0),
        creditUtilization: Number(kpis.creditUtilization || 0),
        recentEnquiries: Number(kpis.recentEnquiries || 0),
        hasOverduePayments: Boolean(
          (report?.overdueAccounts || 0) > 0 ||
            (report?.missedPayments || 0) > 0 ||
            (dash?.overdueCount || 0) > 0
        ),
        interestRatePercent: 9.5,
        tenureMonths: 60,
      };
      setForm(nextForm);
      setProfileLoaded(true);
      await evaluate(nextForm);
      if (notify) showToast('Synced fields from your live profile!');
    } catch {
      await evaluate();
    }
  };

  useEffect(() => {
    syncFromProfile(false);
  }, []);

  const verdictStyle =
    result?.verdict === 'APPLY'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : result?.verdict === 'FIX FIRST'
        ? 'bg-amber-50 border-amber-200 text-amber-800'
        : 'bg-rose-50 border-rose-200 text-rose-800';

  const VerdictIcon =
    result?.verdict === 'APPLY' ? ShieldCheck : result?.verdict === 'FIX FIRST' ? AlertTriangle : XCircle;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Apply or Wait? Loan Readiness Checker</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Evaluate EMI affordability, utilization, enquiries, and overdue risks before submitting a loan application.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-600" /> Loan &amp; Profile Details
            </h2>
            <button
              type="button"
              onClick={() => syncFromProfile(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#5b3df5] text-[11px] font-bold transition"
            >
              <RefreshCw className="w-3 h-3" /> Sync Profile
            </button>
          </div>
          {profileLoaded && (
            <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-1.5">
              Pre-filled from your latest uploaded report &amp; tracked EMIs. Adjust any value to test scenarios.
            </p>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Loan Type</label>
            <select
              value={form.loanType}
              onChange={(e) => setForm({ ...form, loanType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-iris-500"
            >
              {['Car Loan', 'Home Loan', 'Personal Loan', 'Education Loan', 'Credit Card'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { k: 'loanAmount', label: 'Loan Amount (₹)' },
              { k: 'monthlyIncome', label: 'Monthly Income (₹)' },
              { k: 'existingEMI', label: 'Existing EMI (₹)' },
              { k: 'creditUtilization', label: 'Utilization (%)' },
              { k: 'recentEnquiries', label: 'Recent Enquiries' },
              { k: 'interestRatePercent', label: 'Interest Rate (% p.a.)', step: '0.1' },
              { k: 'tenureMonths', label: 'Tenure (Months)' },
            ].map((f) => (
              <div key={f.k}>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{f.label}</label>
                <input
                  type="number"
                  step={f.step || '1'}
                  min={0}
                  value={form[f.k]}
                  onChange={(e) => setForm({ ...form, [f.k]: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
                />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasOverduePayments}
              onChange={(e) => setForm({ ...form, hasOverduePayments: e.target.checked })}
              className="rounded border-slate-300 text-rose-600"
            />
            I currently have overdue payments
          </label>

          <button
            onClick={() => evaluate()}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold shadow-sm hover:brightness-105 transition"
          >
            {loading ? 'Evaluating...' : 'Check Loan Readiness'}
          </button>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {result && (
            <>
              <div className={`rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${verdictStyle}`}>
                <div className="flex items-start gap-3">
                  <VerdictIcon className="w-8 h-8 shrink-0" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">Recommendation</p>
                    <h2 className="text-3xl font-extrabold leading-tight">{result.verdict}</h2>
                    <p className="text-xs mt-1 leading-relaxed">{result.verdictSummary}</p>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="text-xs opacity-75">Est. New Monthly EMI</p>
                  <p className="text-2xl font-extrabold">{formatINR(result.newLoanEMI.monthlyEMI)}</p>
                  <p className="text-xs mt-0.5">Total EMI Ratio: <strong>{result.totalEMIRatio}%</strong></p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {result.factors.map((f) => {
                  const chip =
                    f.status === 'green'
                      ? 'bg-emerald-100 text-emerald-700'
                      : f.status === 'amber'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700';
                  return (
                    <div key={f.id} className="card-surface p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-slate-800">{f.label}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${chip}`}>{f.value}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{f.explanation}</p>
                    </div>
                  );
                })}
              </div>

              <div className="card-surface p-5 overflow-x-auto">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Loan Tenure Comparison</h3>
                <table className="w-full text-sm min-w-[460px]">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                      <th className="py-2 pr-3">Tenure</th>
                      <th className="py-2 pr-3 text-right">Monthly EMI</th>
                      <th className="py-2 pr-3 text-right">Total Interest</th>
                      <th className="py-2 pr-3 text-right">Total Payment</th>
                      <th className="py-2 text-right">Total EMI Ratio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.tenureComparison.map((row) => (
                      <tr key={row.tenureMonths} className={row.tenureMonths === form.tenureMonths ? 'bg-indigo-50/60 font-semibold' : ''}>
                        <td className="py-2.5 pr-3">{row.tenureYears} yrs ({row.tenureMonths} mo)</td>
                        <td className="py-2.5 pr-3 text-right">{formatINR(row.monthlyEMI)}</td>
                        <td className="py-2.5 pr-3 text-right">{formatINR(row.totalInterest)}</td>
                        <td className="py-2.5 pr-3 text-right">{formatINR(row.totalPayment)}</td>
                        <td className="py-2.5 text-right">{row.emiToIncomeRatio}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="card-surface p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Recommended Next Actions</h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {result.nextActions.map((a, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-iris-500 mt-0.5 shrink-0" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl p-4 bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <span>{result.disclaimer}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ApplyOrWaitPage;
