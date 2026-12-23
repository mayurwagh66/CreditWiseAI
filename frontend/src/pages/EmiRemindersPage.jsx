import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Trash2,
  Clock,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, formatDateShort } from '../utils/formatters';

export const EmiRemindersPage = () => {
  const { showToast } = useToast();
  const [emis, setEmis] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [confirmPaidId, setConfirmPaidId] = useState(null);
  const [form, setForm] = useState({
    paymentName: '',
    category: 'credit_card',
    amount: '',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    lender: '',
    daysBefore: 3,
    emailEnabled: true,
  });

  const loadEmis = async () => {
    try {
      const { data } = await api.get('/emi');
      setEmis(data.emis || []);
      setSummary(data.summary || {});
    } catch {
      showToast('Failed to load EMI reminders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmis();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/emi', { ...form, amount: Number(form.amount) });
      showToast('Payment reminder added!');
      setForm({ ...form, paymentName: '', amount: '', lender: '' });
      await loadEmis();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not add reminder.', 'error');
    }
  };

  const handleConfirmPaid = async (id) => {
    try {
      await api.patch(`/emi/${id}/status`, { status: 'paid', userConfirmed: true });
      setConfirmPaidId(null);
      showToast('Payment marked as paid after your confirmation.');
      await loadEmis();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update status.', 'error');
    }
  };

  const handleReopen = async (id) => {
    try {
      await api.patch(`/emi/${id}/status`, { status: 'pending' });
      await loadEmis();
    } catch {
      showToast('Failed to update status.', 'error');
    }
  };

  const handleSendTest = async (id) => {
    try {
      const { data } = await api.post(`/emi/${id}/send-test-reminder`);
      showToast(data.message, 'info');
    } catch {
      showToast('Could not send reminder email.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/emi/${id}`);
      showToast('Reminder removed.');
      await loadEmis();
    } catch {
      showToast('Failed to delete reminder.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Smart EMI &amp; Payment Reminders</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track EMIs and card bills with Node-Cron email reminders. Payments are never auto-marked as paid without your confirmation.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500">Total Monthly Obligations</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatINR(summary.totalMonthlyObligation || 0)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500">Pending Payments</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{summary.pendingCount || 0}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500">Overdue Warnings</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{summary.overdueCount || 0}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500">Confirmed Paid</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{summary.paidCount || 0}</p>
        </div>
      </div>

      {/* Add EMI Form */}
      <form onSubmit={handleAdd} className="card-surface p-5 mb-6 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Name</label>
          <input
            required
            placeholder="e.g. HDFC Credit Card Bill"
            value={form.paymentName}
            onChange={(e) => setForm({ ...form, paymentName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="credit_card">Credit Card</option>
            <option value="personal_loan">Personal Loan</option>
            <option value="car_loan">Car Loan</option>
            <option value="home_loan">Home Loan</option>
            <option value="education_loan">Education Loan</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Amount (₹)</label>
          <input
            required
            type="number"
            min={1}
            placeholder="8000"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Due Date</label>
          <input
            required
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
          />
        </div>
        <button
          type="submit"
          className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Reminder
        </button>
      </form>

      {/* Reminders List */}
      <div className="card-surface p-5">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-iris-600" /> Payment Schedule
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500 py-8 text-center">Loading payments...</p>
        ) : emis.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No EMIs or card due dates added yet.</p>
        ) : (
          <div className="space-y-3">
            {emis.map((emi) => {
              const badge =
                emi.status === 'paid'
                  ? 'bg-emerald-100 text-emerald-700'
                  : emi.status === 'overdue'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-800';
              const Icon =
                emi.status === 'paid' ? CheckCircle2 : emi.status === 'overdue' ? AlertTriangle : Clock;
              return (
                <div
                  key={emi._id}
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{emi.paymentName}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Due {formatDateShort(emi.dueDate)} • Email alert {emi.reminderSettings?.daysBefore ?? 3}d before
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-extrabold text-slate-900 mr-1">{formatINR(emi.amount)}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${badge}`}>
                      {emi.status}
                    </span>

                    {emi.status !== 'paid' ? (
                      <button
                        onClick={() => setConfirmPaidId(emi._id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReopen(emi._id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold"
                      >
                        Mark Pending
                      </button>
                    )}

                    <button
                      onClick={() => handleSendTest(emi._id)}
                      title="Send reminder email"
                      className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-iris-600"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(emi._id)}
                      title="Delete reminder"
                      className="p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal before marking Paid */}
      {confirmPaidId && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmPaidId(null)}
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-extrabold text-slate-900">Confirm Payment Completed</h3>
            <p className="text-sm text-slate-600 mt-2">
              Please confirm that you have already paid this EMI or credit card bill. We only mark payments completed
              with your explicit confirmation.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                onClick={() => setConfirmPaidId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmPaid(confirmPaidId)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold"
              >
                Yes, I Paid It
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default EmiRemindersPage;
