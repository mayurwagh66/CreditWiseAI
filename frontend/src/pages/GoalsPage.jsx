import { useEffect, useState } from 'react';
import { Target, Plus, CheckCircle2, Circle, Trash2, Calendar } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { GoalHouse } from '../components/Illustrations';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDateShort } from '../utils/formatters';

export const GoalsPage = () => {
  const { showToast } = useToast();
  const [templates, setTemplates] = useState([]);
  const [goals, setGoals] = useState([]);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    goalType: 'home_loan',
    title: '',
    targetDate: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
  });

  const loadAll = async () => {
    try {
      const [tplRes, goalRes] = await Promise.all([api.get('/goals/templates'), api.get('/goals')]);
      setTemplates(tplRes.data.templates || []);
      const list = goalRes.data.goals || [];
      setGoals(list);
      if (list.length > 0 && !selectedGoalId) setSelectedGoalId(list[0]._id);
    } catch {
      showToast('Failed to load goals.', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/goals', form);
      showToast('Goal roadmap created!');
      setShowNew(false);
      setForm({ ...form, title: '' });
      setSelectedGoalId(data.goal._id);
      await loadAll();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not create goal.', 'error');
    }
  };

  const toggleTask = async (goalId, taskId, completed) => {
    try {
      const { data } = await api.patch(`/goals/${goalId}/progress`, { taskId, completed });
      setGoals((prev) => prev.map((g) => (g._id === goalId ? data.goal : g)));
    } catch {
      showToast('Could not update task progress.', 'error');
    }
  };

  const deleteGoal = async (goalId) => {
    try {
      await api.delete(`/goals/${goalId}`);
      showToast('Goal deleted.');
      setSelectedGoalId(null);
      await loadAll();
    } catch {
      showToast('Could not delete goal.', 'error');
    }
  };

  const activeGoal = goals.find((g) => g._id === selectedGoalId) || goals[0] || null;

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Goal Mode — Credit Goal Planner</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create a structured month-by-month preparation roadmap. No guaranteed loan approvals promised.
          </p>
        </div>
        <button
          onClick={() => setShowNew((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Financial Goal
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreateGoal} className="card-surface p-5 mb-6 grid sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Goal Type</label>
            <select
              value={form.goalType}
              onChange={(e) => setForm({ ...form, goalType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            >
              {templates.map((t) => (
                <option key={t.goalType} value={t.goalType}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Custom Title (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Home Loan in 6 Months"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Target Date</label>
            <input
              type="date"
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="py-2.5 rounded-xl bg-navy-850 text-white text-sm font-bold hover:bg-navy-800 transition"
          >
            Generate Roadmap
          </button>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <Target className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No financial goals yet</h3>
          <p className="text-sm text-slate-500 mt-1">Click &ldquo;New Financial Goal&rdquo; to generate a personalized roadmap.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Goals Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            {goals.map((g) => (
              <div
                key={g._id}
                onClick={() => setSelectedGoalId(g._id)}
                className={`cursor-pointer card-surface p-4 border-2 transition ${
                  activeGoal?._id === g._id ? 'border-iris-500 bg-indigo-50/40' : 'border-transparent hover:border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{g.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Target {formatDateShort(g.targetDate)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteGoal(g._id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500">Progress</span>
                  <span className="text-iris-600">{g.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5a67f2] to-[#9b8afb] transition-all"
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Active Roadmap */}
          {activeGoal && (
            <div className="lg:col-span-8 card-surface p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-iris-600">Preparation Roadmap</span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{activeGoal.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">{activeGoal.description}</p>
                </div>
                <GoalHouse />
              </div>

              <div className="mt-5 space-y-4">
                {activeGoal.milestones.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-iris-700 text-[11px] font-bold">
                          {m.monthLabel}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500">{m.phase}</span>
                    </div>
                    <div className="space-y-2">
                      {m.tasks.map((t) => (
                        <button
                          key={t.taskId}
                          onClick={() => toggleTask(activeGoal._id, t.taskId, !t.completed)}
                          className="w-full flex items-center gap-2.5 text-left text-sm p-2 rounded-xl hover:bg-white transition"
                        >
                          {t.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                          <span className={t.completed ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}>
                            {t.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default GoalsPage;
