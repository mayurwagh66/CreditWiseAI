import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { Gauge, ArrowDownRight, ShieldCheck, Info } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

export const SimulatorPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    creditLimit: 50000,
    currentBalance: 30000,
    repaymentAmount: 15000,
    additionalSpend: 0,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async (payload = form) => {
    setLoading(true);
    try {
      const { data } = await api.post('/simulator/scenario', payload);
      setResult(data.results);
    } catch (error) {
      showToast(error.response?.data?.message || 'Simulation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, []);

  const chartData = result
    ? [
        { name: 'Current', utilization: result.currentUtilization },
        { name: 'Simulated', utilization: result.simulatedUtilization },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">What-If Credit Health Simulator</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Explore how repayments or new card spends change your credit utilization and available credit.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="lg:col-span-5 card-surface p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-iris-600" /> Configure Scenario
          </h2>

          {[
            { key: 'creditLimit', label: 'Credit Card Limit', max: 500000, step: 5000 },
            { key: 'currentBalance', label: 'Current Outstanding Balance', max: form.creditLimit, step: 1000 },
            { key: 'repaymentAmount', label: 'Proposed Repayment Amount', max: form.currentBalance, step: 1000 },
            { key: 'additionalSpend', label: 'Planned Additional Spend', max: form.creditLimit, step: 1000 },
          ].map((item) => (
            <div key={item.key}>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>{item.label}</span>
                <span className="text-iris-600">{formatINR(form[item.key])}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1000, item.max || 50000)}
                step={item.step}
                value={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: Number(e.target.value) })}
                className="w-full accent-iris-600"
              />
              <input
                type="number"
                min={0}
                value={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: Math.max(0, Number(e.target.value) || 0) })}
                className="mt-1.5 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
              />
            </div>
          ))}

          <button
            onClick={() => runSimulation()}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold shadow-sm hover:brightness-105 transition"
          >
            {loading ? 'Calculating...' : 'Simulate Utilization Impact'}
          </button>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Pay ₹15,000', repaymentAmount: 15000, additionalSpend: 0 },
              { label: 'Bring to 30%', repaymentAmount: Math.max(0, Math.round(form.currentBalance - form.creditLimit * 0.3)), additionalSpend: 0 },
              { label: 'Pay in Full', repaymentAmount: form.currentBalance, additionalSpend: 0 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  const next = { ...form, repaymentAmount: preset.repaymentAmount, additionalSpend: preset.additionalSpend };
                  setForm(next);
                  runSimulation(next);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-7 space-y-5">
          {result && (
            <>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="card-surface p-5">
                  <p className="text-xs font-medium text-slate-500">Current Utilization</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{result.currentUtilization}%</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                    {result.currentBand.label}
                  </span>
                </div>

                <div className="card-surface p-5 border-indigo-200 bg-indigo-50/40">
                  <p className="text-xs font-medium text-slate-500">Simulated Utilization</p>
                  <p className="text-3xl font-extrabold text-iris-600 mt-1">{result.simulatedUtilization}%</p>
                  <span
                    className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      result.simulatedUtilization <= 30
                        ? 'bg-emerald-100 text-emerald-700'
                        : result.simulatedUtilization <= 50
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    <ArrowDownRight className="w-3 h-3" /> {result.utilizationDelta > 0 ? '+' : ''}
                    {result.utilizationDelta}% pts
                  </span>
                </div>

                <div className="card-surface p-5">
                  <p className="text-xs font-medium text-slate-500">New Available Credit</p>
                  <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                    {formatINR(result.simulatedAvailableCredit)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-2">
                    Balance change: {formatINR(Math.abs(result.balanceReduction))}{' '}
                    {result.balanceReduction >= 0 ? 'lower' : 'higher'}
                  </p>
                </div>
              </div>

              <div className="card-surface p-6">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Utilization Comparison vs 30% Benchmark</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barSize={64}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} unit="%" axisLine={false} tickLine={false} />
                      <Tooltip formatter={(val) => `${val}%`} />
                      <ReferenceLine y={30} stroke="#10b981" strokeDasharray="4 4" label={{ value: '30% Target', fill: '#059669', fontSize: 11 }} />
                      <Bar dataKey="utilization" radius={[12, 12, 0, 0]}>
                        {chartData.map((d, idx) => (
                          <Cell
                            key={idx}
                            fill={d.utilization > 50 ? '#ef4444' : d.utilization > 30 ? '#f59e0b' : '#10b981'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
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

export default SimulatorPage;
