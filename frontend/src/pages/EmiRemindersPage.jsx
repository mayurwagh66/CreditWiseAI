import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Trash2,
  Clock,
  Send,
  ExternalLink,
  BellRing,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatINR, formatDateShort } from '../utils/formatters';

export const EmiRemindersPage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [emis, setEmis] = useState([]);
  const [summary, setSummary] = useState({});
  const [emailStatus, setEmailStatus] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [sendingDigest, setSendingDigest] = useState(false);
  const [runningSweep, setRunningSweep] = useState(false);
  const [sendingRowId, setSendingRowId] = useState(null);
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
      const [emiRes, statusRes] = await Promise.all([api.get('/emi'), api.get('/emi/email-status')]);
      setEmis(emiRes.data.emis || []);
      setSummary(emiRes.data.summary || {});
      setEmailStatus(statusRes.data.emailStatus || null);
    } catch {
      showToast('Failed to load EMI reminders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmis();
  }, []);

  const handleToggleEmailAlerts = async () => {
    try {
      const next = !(user?.emailRemindersEnabled ?? true);
      await updateProfile({ emailRemindersEnabled: next });
      showToast(next ? 'Email alerts enabled!' : 'Email alerts paused.');
    } catch {
      showToast('Could not update email preference.', 'error');
    }
  };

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
    setSendingRowId(id);
    try {
      const { data } = await api.post(`/emi/${id}/send-test-reminder`);
      if (data.previewUrl) setPreviewUrl(data.previewUrl);
      showToast(data.message, 'info');
      await loadEmis();
    } catch {
      showToast('Could not send reminder email.', 'error');
    } finally {
      setSendingRowId(null);
    }
  };

  const handleSendDigest = async () => {
    setSendingDigest(true);
    try {
      const { data } = await api.post('/emi/send-summary-alert');
      if (data.previewUrl) setPreviewUrl(data.previewUrl);
      showToast(data.message, 'info');
    } catch {
      showToast('Could not send digest email.', 'error');
    } finally {
      setSendingDigest(false);
    }
  };

  const handleRunSweep = async () => {
    setRunningSweep(true);
    try {
      const { data } = await api.post('/emi/run-sweep-now');
      showToast(data.message, 'info');
      await loadEmis();
    } catch {
      showToast('Could not run reminder sweep.', 'error');
    } finally {
      setRunningSweep(false);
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

  const alertsEnabled = user?.emailRemindersEnabled ?? true;

  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-2xl font-black text-[#080d24]">Smart EMI &amp; Payment Reminders</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">
          Track EMIs and card bills with automated Node-Cron email alerts. Payments are never auto-marked as paid without your confirmation.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="card-surface p-4">
          <p className="text-xs font-semibold text-slate-500">Total Monthly Obligations</p>
          <p className="text-2xl font-black text-[#080d24] mt-1">{formatINR(summary.totalMonthlyObligation || 0)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-semibold text-slate-500">Pending Payments</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{summary.pendingCount || 0}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-semibold text-slate-500">Overdue Warnings</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{summary.overdueCount || 0}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-semibold text-slate-500">Confirmed Paid</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{summary.paidCount || 0}</p>
        </div>
      </div>

      {/* Email Alert Facility Control Panel */}
      <div className="rounded-2xl p-4 sm:p-5 mb-5 bg-gradient-to-r from-[#eeecff] via-[#f1f0ff] to-[#e6f7ff] border border-indigo-100/90 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-white text-[#5b3df5] shadow-sm flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-black text-[#080d24]">Email Alerts Facility</h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                  emailStatus?.mode === 'smtp'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {emailStatus?.mode === 'smtp' ? 'Live SMTP Connected' : 'Ethereal Test Preview Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              Sending to <strong className="text-slate-900">{user?.email}</strong> • Daily auto-sweep at <strong>09:00 AM</strong> + instant high-utilization alerts (&gt;50%).
              {emailStatus?.mode !== 'smtp' && (
                <span> Configure <code>SMTP_USER</code>/<code>SMTP_PASS</code> in <code>backend/.env</code> for real inbox delivery.</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleEmailAlerts}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
              alertsEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Alerts: {alertsEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={handleRunSweep}
            disabled={runningSweep}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-60 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runningSweep ? 'animate-spin' : ''}`} />
            Check Due Now
          </button>
          <button
            type="button"
            onClick={handleSendDigest}
            disabled={sendingDigest}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5b3df5] to-[#7452ff] hover:brightness-105 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm disabled:opacity-60 transition"
          >
            <Send className="w-3.5 h-3.5" />
            {sendingDigest ? 'Sending...' : 'Send Alert Digest'}
          </button>
        </div>
      </div>

      {/* Live Preview Link Banner (shown in Ethereal Test Preview Mode) */}
      {previewUrl && (
        <div className="mb-5 rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Your alert email was generated successfully in the test inbox!</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              Open Email Preview <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => setPreviewUrl(null)}
              className="text-xs font-bold text-emerald-700 hover:underline px-1"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Add EMI Form */}
      <form onSubmit={handleAdd} className="card-surface p-5 mb-5 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Name</label>
          <input
            required
            placeholder="e.g. HDFC Credit Card Bill"
            value={form.paymentName}
            onChange={(e) => setForm({ ...form, paymentName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#5b3df5]"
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
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#5b3df5]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Due Date</label>
          <input
            required
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#5b3df5]"
          />
        </div>
        <button
          type="submit"
          className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-extrabold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Reminder
        </button>
      </form>

      {/* Reminders List */}
      <div className="card-surface p-5">
        <h2 className="text-base font-black text-[#080d24] mb-4 flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-[#5b3df5]" /> Payment Schedule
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
                      <h3 className="text-sm font-extrabold text-[#080d24]">{emi.paymentName}</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Due {formatDateShort(emi.dueDate)} • Email alert {emi.reminderSettings?.daysBefore ?? 3}d before
                        {emi.reminderSettings?.lastReminderSentAt && (
                          <span> • Last sent {formatDateShort(emi.reminderSettings.lastReminderSentAt)}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-black text-[#080d24] mr-1">{formatINR(emi.amount)}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold capitalize ${badge}`}>
                      {emi.status}
                    </span>

                    {emi.status !== 'paid' ? (
                      <button
                        onClick={() => setConfirmPaidId(emi._id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReopen(emi._id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold"
                      >
                        Mark Pending
                      </button>
                    )}

                    <button
                      onClick={() => handleSendTest(emi._id)}
                      disabled={sendingRowId === emi._id}
                      title="Send alert email now"
                      className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#5b3df5] disabled:opacity-50"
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
            <h3 className="text-lg font-black text-[#080d24]">Confirm Payment Completed</h3>
            <p className="text-sm text-slate-600 mt-2">
              Please confirm that you have already paid this EMI or credit card bill. We only mark payments completed
              with your explicit confirmation.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                onClick={() => setConfirmPaidId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmPaid(confirmPaidId)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-extrabold"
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
