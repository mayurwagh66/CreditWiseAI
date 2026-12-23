import { useState } from 'react';
import { User, Settings, ShieldCheck, Save } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ProfileSettingsPage = ({ mode = 'profile' }) => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    journeyType: user?.journeyType || 'existing',
    emailRemindersEnabled: user?.emailRemindersEnabled ?? true,
    monthlyReminderDaysBefore: user?.monthlyReminderDaysBefore ?? 3,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Preferences saved successfully!');
    } catch {
      showToast('Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          {mode === 'settings' ? <Settings className="w-6 h-6 text-iris-600" /> : <User className="w-6 h-6 text-iris-600" />}
          {mode === 'settings' ? 'Settings & Notifications' : 'Your Profile'}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account details, journey path, and email reminder preferences.</p>
      </div>

      <div className="max-w-2xl card-surface p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-iris-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Credit Journey Type</label>
            <select
              value={form.journeyType}
              onChange={(e) => setForm({ ...form, journeyType: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-iris-500"
            >
              <option value="existing">I already have a credit history</option>
              <option value="first_time">I don&apos;t have a credit history (First Credit Path)</option>
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="flex items-center gap-3 text-sm font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.emailRemindersEnabled}
                onChange={(e) => setForm({ ...form, emailRemindersEnabled: e.target.checked })}
                className="rounded border-slate-300 text-iris-600"
              />
              Enable scheduled EMI &amp; credit card email reminders
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>Notify me</span>
              <input
                type="number"
                min={0}
                max={14}
                value={form.monthlyReminderDaysBefore}
                onChange={(e) => setForm({ ...form, monthlyReminderDaysBefore: Number(e.target.value) })}
                className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white text-center"
              />
              <span>days before payment due date</span>
            </div>
          </div>

          <div className="rounded-xl p-3.5 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            CreditWise AI never stores PAN, Aadhaar, card PINs, CVVs, or banking passwords.
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ProfileSettingsPage;
