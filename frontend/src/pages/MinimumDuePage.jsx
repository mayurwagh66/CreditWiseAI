import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Calculator, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

export const MinimumDuePage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    outstandingBalance: 30000,
    monthlyInterestRatePercent: 3,
    minimumPaymentPercent: 5,
    minimumFloorAmount: 1500,
    customMonthlyPayment: 3000,
    targetMonths: 10,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculate = async (payload = form) => {
    setLoading(true);
    try {
      const { data } = await api.post('/repayment/calculate', payload);
      setResult(data.results);
    } catch (error) {
      showToast(error.response?.data?.message || 'Calculation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculate();
  }, []);

  // Merge schedules for comparison chart
  const chartData = [];
  if (result) {
    const maxLen = Math.min(
      36,
      Math.max(result.optionAMinDue.schedule.length, result.optionBFixed.schedule.length)
    );
    for (let i = 0; i < maxLen; i += 1) {
      const a = result.optionAMinDue.schedule[i];
      const b = result.optionBFixed.schedule[i];
      chartData.push({
        month: `M${a?.month ?? b?.month ?? i}`,
        minimumDue: a?.balance ?? 0,
        fixedPayment: b?.balance ?? 0,
      });
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Minimum Due Trap Calculator</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Compare paying only the minimum due, a fixed monthly amount, or paying the full balance immediately.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-iris-600" /> Card Assumptions
          </h2>

          {[
            { k: 'outstandingBalance', label: 'Outstanding Card Balance (₹)' },
            { k: 'monthlyInterestRatePercent', label: 'Monthly Interest Rate (%)', step: '0.1' },
            { k: 'minimumPaymentPercent', label: 'Minimum Due (% of Balance)' },
            { k: 'minimumFloorAmount', label: 'Minimum Due Floor (₹)' },
            { k: 'customMonthlyPayment', label: 'Fixed Monthly Payment (₹)' },
            { k: 'targetMonths', label: 'Target Debt-Free Timeline (Months)' },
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

          <button
            onClick={() => calculate()}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold shadow-sm hover:brightness-105 transition"
          >
            {loading ? 'Calculating...' : 'Compare Repayment Plans'}
          </button>
        </div>

        <div className="lg:col-span-8 space-y-5">
          {result && (
            <>
              {(result.optionAMinDue.unpayable || result.optionBFixed.unpayable) && (
                <div className="rounded-2xl p-4 bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2.5 text-sm">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Warning: Debt May Not Decrease</p>
                    <p className="text-xs mt-1">{result.optionBFixed.warning || result.optionAMinDue.warning}</p>
                  </div>
                </div>
              )}

              {/* Option A / B / C Cards */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="card-surface p-5 border-rose-200/80 bg-rose-50/40">
                  <span className="text-[11px] font-bold uppercase text-rose-600">Option A • Minimum Due</span>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
                    {result.optionAMinDue.unpayable ? 'Never' : `${result.optionAMinDue.months} mo`}
                  </p>
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p>Total Interest: <strong>{result.optionAMinDue.unpayable ? 'Growing' : formatINR(result.optionAMinDue.totalInterest)}</strong></p>
                    <p>Total Paid: <strong>{result.optionAMinDue.unpayable ? '—' : formatINR(result.optionAMinDue.totalRepayment)}</strong></p>
                  </div>
                </div>

                <div className="card-surface p-5 border-indigo-200 bg-indigo-50/40">
                  <span className="text-[11px] font-bold uppercase text-iris-600">
                    Option B • Fixed ({formatINR(form.customMonthlyPayment)}/mo)
                  </span>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
                    {result.optionBFixed.unpayable ? 'Never' : `${result.optionBFixed.months} mo`}
                  </p>
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p>Total Interest: <strong>{result.optionBFixed.unpayable ? 'Growing' : formatINR(result.optionBFixed.totalInterest)}</strong></p>
                    <p>Total Paid: <strong>{result.optionBFixed.unpayable ? '—' : formatINR(result.optionBFixed.totalRepayment)}</strong></p>
                  </div>
                </div>

                <div className="card-surface p-5 border-emerald-200 bg-emerald-50/40">
                  <span className="text-[11px] font-bold uppercase text-emerald-700">Option C • Pay in Full</span>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1.5">1 mo</p>
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p>Interest Paid: <strong>₹0</strong></p>
                    <p>Interest Avoided: <strong>{formatINR(result.optionCFull.interestAvoidedVsMinimum)}</strong></p>
                  </div>
                </div>
              </div>

              {/* Savings & Target Payoff */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="card-surface p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500">Savings with Fixed Payment vs Minimum Due</p>
                    <p className="text-xl font-extrabold text-slate-900 mt-1">
                      {result.savingsSummary.interestSavedWithFixedVsMin !== null
                        ? `${formatINR(result.savingsSummary.interestSavedWithFixedVsMin)} saved`
                        : 'Increase fixed payment above interest'}
                    </p>
                    {result.savingsSummary.monthsSavedWithFixedVsMin !== null && (
                      <p className="text-xs text-emerald-700 mt-0.5">
                        Cleared {result.savingsSummary.monthsSavedWithFixedVsMin} months faster
                      </p>
                    )}
                  </div>
                </div>

                <div className="card-surface p-5 bg-gradient-to-br from-[#f2f4ff] to-white">
                  <p className="text-xs font-bold text-slate-500">
                    To Be Debt-Free in {result.targetPlan.targetMonths} Months
                  </p>
                  <p className="text-xl font-extrabold text-iris-600 mt-1">
                    Pay {formatINR(result.targetPlan.requiredMonthlyPayment)} / month
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Estimated interest: {formatINR(result.targetPlan.totalInterest)}
                  </p>
                </div>
              </div>

              {/* Balance Projection Chart */}
              <div className="card-surface p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Remaining Balance Trajectory</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip formatter={(val) => formatINR(val)} />
                      <Legend />
                      <Line type="monotone" dataKey="minimumDue" name="Minimum Due" stroke="#ef4444" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="fixedPayment" name="Fixed Payment" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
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

export default MinimumDuePage;
