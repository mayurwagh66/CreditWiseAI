import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { AlertTriangle, ShieldCheck, Info, Activity } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const SCENARIOS = [
  { id: 'income_decrease', label: 'Monthly Income Decrease', shockLabel: 'Income reduction amount (₹)', defaultShock: 5000 },
  { id: 'medical_expense', label: 'Unexpected Medical Expense', shockLabel: 'One-time medical expense (₹)', defaultShock: 25000 },
  { id: 'household_emergency', label: 'Emergency Household Expense', shockLabel: 'One-time emergency cost (₹)', defaultShock: 15000 },
  { id: 'new_loan', label: 'New Loan Commitment', shockLabel: 'Added monthly EMI (₹)', defaultShock: 6000 },
  { id: 'temporary_income_loss', label: 'Temporary Loss of Income', shockLabel: 'Months without income', isMonths: true, defaultShock: 2 },
  { id: 'expense_increase', label: 'Increase in Monthly Expenses', shockLabel: 'Monthly expense increase (₹)', defaultShock: 4000 },
];

export const RiskWarningPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    monthlyIncome: 30000,
    monthlyEMI: 8000,
    essentialExpenses: 12000,
    otherObligations: 0,
    savings: 40000,
    scenarioType: 'income_decrease',
    shockAmount: 5000,
    shockMonths: 2,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get('/risk/summary')
      .then((res) => {
        if (res.data.defaults) {
          setForm((prev) => ({ ...prev, ...res.data.defaults }));
        }
      })
      .catch(() => {});
  }, []);

  const runSimulation = async (override = form) => {
    setLoading(true);
    try {
      const { data } = await api.post('/risk/simulate', override);
      setResult(data.results);
    } catch (error) {
      showToast(error.response?.data?.message || 'Risk simulation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, []);

  const activeScenario = SCENARIOS.find((s) => s.id === form.scenarioType) || SCENARIOS[0];

  const badgeStyle =
    result?.riskLevel === 'red'
      ? 'bg-rose-100 text-rose-700 border-rose-200'
      : result?.riskLevel === 'amber'
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-emerald-100 text-emerald-700 border-emerald-200';

  const chartData = result
    ? [
        { name: 'Current Buffer', amount: result.current.remainingBuffer },
        { name: 'Simulated Buffer', amount: result.simulated.remainingBuffer },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">AI Credit Risk Early Warning</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Test unexpected life events to spot cash-flow pressure before it affects your repayment habits.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-pink-600" /> Financial Profile &amp; Event
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {[
              { k: 'monthlyIncome', label: 'Monthly Income (₹)' },
              { k: 'monthlyEMI', label: 'Monthly EMI (₹)' },
              { k: 'essentialExpenses', label: 'Essential Expenses (₹)' },
              { k: 'otherObligations', label: 'Other Obligations (₹)' },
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
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Savings / Emergency Buffer (₹)</label>
            <input
              type="number"
              min={0}
              value={form.savings}
              onChange={(e) => setForm({ ...form, savings: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Select Life Event Scenario</label>
            <select
              value={form.scenarioType}
              onChange={(e) => {
                const sc = SCENARIOS.find((s) => s.id === e.target.value);
                setForm({
                  ...form,
                  scenarioType: e.target.value,
                  ...(sc?.isMonths ? { shockMonths: sc.defaultShock } : { shockAmount: sc?.defaultShock || 5000 }),
                });
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-iris-500"
            >
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">{activeScenario.shockLabel}</label>
            <input
              type="number"
              min={activeScenario.isMonths ? 1 : 0}
              value={activeScenario.isMonths ? form.shockMonths : form.shockAmount}
              onChange={(e) => {
                const v = Math.max(0, Number(e.target.value) || 0);
                setForm(activeScenario.isMonths ? { ...form, shockMonths: Math.max(1, v) } : { ...form, shockAmount: v });
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
            />
          </div>

          <button
            onClick={() => runSimulation()}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold shadow-sm hover:brightness-105 transition"
          >
            {loading ? 'Running Stress Test...' : 'Simulate Financial Event'}
          </button>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {result && (
            <>
              <div className={`rounded-2xl p-5 border flex items-start gap-3 ${badgeStyle}`}>
                {result.riskLevel === 'green' ? (
                  <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider">{result.scenarioLabel}</span>
                  <h3 className="text-xl font-extrabold mt-0.5">{result.riskLabel}</h3>
                  <p className="text-xs opacity-90 mt-1">
                    Estimated emergency cushion after event: <strong>{result.simulated.emergencyMonthsCovered} months</strong>
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="card-surface p-4">
                  <p className="text-xs text-slate-500">Current Monthly Buffer</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {formatINR(result.current.remainingBuffer)}
                  </p>
                </div>
                <div className="card-surface p-4">
                  <p className="text-xs text-slate-500">Simulated Monthly Buffer</p>
                  <p
                    className={`text-2xl font-extrabold mt-1 ${
                      result.simulated.remainingBuffer < 0 ? 'text-rose-600' : 'text-iris-600'
                    }`}
                  >
                    {formatINR(result.simulated.remainingBuffer)}
                  </p>
                </div>
                <div className="card-surface p-4">
                  <p className="text-xs text-slate-500">Savings After Event</p>
                  <p
                    className={`text-2xl font-extrabold mt-1 ${
                      result.simulated.savingsAfterShock < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatINR(result.simulated.savingsAfterShock)}
                  </p>
                </div>
              </div>

              <div className="card-surface p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Monthly Cash-Flow Buffer Comparison</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barSize={64}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip formatter={(val) => formatINR(val)} />
                      <Bar dataKey="amount" radius={[12, 12, 0, 0]}>
                        {chartData.map((d, i) => (
                          <Cell key={i} fill={d.amount < 0 ? '#ef4444' : i === 0 ? '#6366f1' : result.riskLevel === 'amber' ? '#f59e0b' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-surface p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-2.5">Preventive Recommendations</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                  {result.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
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

export default RiskWarningPage;
