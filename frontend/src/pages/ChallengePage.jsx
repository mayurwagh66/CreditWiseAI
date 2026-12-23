import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const PHASES = [
  { key: '30_days', title: 'First 30 Days — Audit & Organize', color: 'from-cyan-500 to-sky-500' },
  { key: '60_days', title: 'Next 60 Days — Reduce Pressure', color: 'from-indigo-500 to-violet-500' },
  { key: '90_days', title: 'Next 90 Days — Sustain & Reassess', color: 'from-emerald-500 to-teal-500' },
];

export const ChallengePage = () => {
  const { showToast } = useToast();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadChallenge = async () => {
    try {
      const { data } = await api.get('/challenges');
      setChallenge(data.challenge);
    } catch {
      showToast('Failed to load challenge.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChallenge();
  }, []);

  const toggleTask = async (taskId, completed) => {
    if (!challenge) return;
    try {
      const { data } = await api.patch(`/challenges/${challenge._id}/progress`, { taskId, completed });
      setChallenge(data.challenge);
      if (completed) showToast('Task completed! Keep going!');
    } catch {
      showToast('Could not update task.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">30-60-90 Day Credit Improvement Challenge</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Small, consistent habits build healthier credit profiles over time. Track tasks and earn milestone badges.
        </p>
      </div>

      {loading || !challenge ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">Loading your improvement roadmap...</div>
      ) : (
        <div className="space-y-6">
          {/* Progress Header Card */}
          <div className="rounded-3xl p-6 bg-gradient-to-r from-[#0f163b] via-[#1b2460] to-[#113158] text-white shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#19e8e8] uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> Active Program
                </span>
                <h2 className="text-2xl font-extrabold mt-1">
                  {challenge.completedTasks.length} / {challenge.tasks.length} Tasks Completed
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-4xl font-extrabold text-[#19e8e8]">{challenge.progress}%</p>
                <p className="text-xs text-slate-300">Overall Completion</p>
              </div>
            </div>
            <div className="mt-4 h-3 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#19e8e8] to-[#818cf8] transition-all duration-500"
                style={{ width: `${Math.max(2, challenge.progress)}%` }}
              />
            </div>

            {challenge.earnedBadges?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {challenge.earnedBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold"
                  >
                    <Award className="w-3.5 h-3.5" /> {badge}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 3 Phases */}
          <div className="grid lg:grid-cols-3 gap-5">
            {PHASES.map((phase) => {
              const tasks = challenge.tasks.filter((t) => t.phase === phase.key);
              const done = tasks.filter((t) => t.completed).length;
              return (
                <div key={phase.key} className="card-surface overflow-hidden flex flex-col">
                  <div className={`px-5 py-4 bg-gradient-to-r ${phase.color} text-white`}>
                    <h3 className="text-sm font-extrabold">{phase.title}</h3>
                    <p className="text-xs opacity-90 mt-0.5">
                      {done} of {tasks.length} completed
                    </p>
                  </div>
                  <div className="p-4 space-y-3 flex-1">
                    {tasks.map((t) => (
                      <button
                        key={t.taskId}
                        onClick={() => toggleTask(t.taskId, !t.completed)}
                        className={`w-full text-left p-3 rounded-2xl border transition flex items-start gap-3 ${
                          t.completed
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-slate-50/70 border-slate-100 hover:border-indigo-200'
                        }`}
                      >
                        {t.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase text-iris-600">{t.dayLabel}</span>
                          <p className={`text-sm font-bold leading-snug ${t.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                            {t.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ChallengePage;
