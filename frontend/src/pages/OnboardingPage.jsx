import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Leaf,
  ArrowRight,
  Check,
  Play,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { ExistingHistoryArt, NewUserStepsArt } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const STEPS = [
  { num: 1, label: 'Choose Journey', active: true },
  { num: 2, label: 'Set up Profile', active: false },
  { num: 3, label: 'Get Insights', active: false },
];

export const OnboardingPage = () => {
  const { updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  const selectExisting = async (withDemo = false) => {
    setLoading(withDemo ? 'demo' : 'existing');
    try {
      await updateProfile({ journeyType: 'existing' });
      if (withDemo) {
        await api.post('/credit/load-demo', { profileId: '101', userConsented: true });
        await api.post('/goals', {
          goalType: 'home_loan',
          title: 'Get ready for a Home Loan in 6 Months',
        });
        await api.post('/emi', {
          paymentName: 'Personal Loan EMI (Demo)',
          category: 'personal_loan',
          amount: 8000,
          dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
          lender: 'Demo Metro Finance',
          emailEnabled: true,
        });
        showToast('Simulated demo credit profile loaded!');
        navigate('/dashboard');
      } else {
        navigate('/analyzer');
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not update journey.', 'error');
    } finally {
      setLoading(null);
    }
  };

  const selectFirstTime = async () => {
    setLoading('first_time');
    try {
      await updateProfile({ journeyType: 'first_time' });
      showToast('Welcome to the First Credit Path!');
      navigate('/first-credit-path');
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not update journey.', 'error');
    } finally {
      setLoading(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-[1060px] mx-auto py-3 sm:py-6">
        {/* 3-Step Horizontal Stepper matching design */}
        <div className="max-w-lg mx-auto mb-8 sm:mb-10 px-2">
          <div className="flex items-start justify-between relative">
            {/* Connector Line */}
            <div className="absolute left-12 right-12 top-4 h-[2px] bg-slate-200/90" />
            {STEPS.map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center gap-2 w-28">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition ${
                    step.active
                      ? 'bg-[#5a3bf5] text-white shadow-[0_6px_16px_rgba(90,59,245,0.35)]'
                      : 'bg-[#bcc3d4] text-white'
                  }`}
                >
                  {step.num}
                </span>
                <span
                  className={`text-xs font-semibold text-center whitespace-nowrap ${
                    step.active ? 'text-[#2a1f6e] font-bold' : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Centered Headline with Purple Brush Underline */}
        <div className="text-center mb-9">
          <h1 className="text-3xl sm:text-[38px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Let&apos;s personalize your{' '}
            <span className="text-[#5a3bf5] relative inline-block">
              credit journey
              <svg
                viewBox="0 0 260 14"
                className="absolute left-0 -bottom-2 w-full h-3 text-[#7052f7]"
                fill="none"
              >
                <path
                  d="M3 10 C 65 2, 175 2, 257 9"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-[15.5px] text-slate-600 max-w-xl mx-auto">
            Tell us about your credit background so we can tailor the best experience for you.
          </p>
        </div>

        {/* Two Large White Journey Cards matching uploaded design */}
        <div className="grid lg:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: For Existing Users */}
          <div className="bg-white rounded-[26px] border border-[#c7bdfc] shadow-[0_12px_34px_rgba(90,59,245,0.08)] p-6 sm:p-7 flex flex-col justify-between transition hover:shadow-[0_16px_38px_rgba(90,59,245,0.13)]">
            <div>
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eeebff] text-[#4328c9] text-xs font-bold mb-5">
                <CreditCard className="w-3.5 h-3.5" />
                For Existing Users
              </div>

              {/* Copy + 3D Illustration */}
              <div className="flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-extrabold text-slate-900 leading-[1.2]">
                    I already have a <br className="hidden sm:inline" /> credit history
                  </h2>
                  <p className="mt-3 text-[13.5px] text-slate-600 leading-relaxed">
                    I have used a credit card or taken a loan before and want to analyze my report, track utilization
                    and improve my score.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-[13.5px] font-medium text-slate-800">
                    {[
                      'Upload credit report (PDF)',
                      'Full utilization & repayment analysis',
                      'Get personalized improvement plan',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#16a34a] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-center pt-1">
                  <ExistingHistoryArt />
                </div>
              </div>
            </div>

            {/* Bottom Button Row */}
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => selectExisting(false)}
                disabled={Boolean(loading)}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#5a3bf5] to-[#7452ff] hover:brightness-105 text-white text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(90,59,245,0.3)] disabled:opacity-60 transition whitespace-nowrap"
              >
                {loading === 'existing' ? 'Opening...' : 'Upload Report / Enter Manually'}
                {loading !== 'existing' && <ArrowRight className="w-4 h-4 shrink-0" />}
              </button>
              <button
                onClick={() => selectExisting(true)}
                disabled={Boolean(loading)}
                className="py-3.5 px-5 rounded-2xl bg-white border border-slate-200 hover:border-[#b7abf9] hover:bg-slate-50 text-slate-900 text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-slate-900" />
                {loading === 'demo' ? 'Loading...' : 'Try Demo Report'}
              </button>
            </div>
          </div>

          {/* Card 2: For New Users */}
          <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,66,0.06)] p-6 sm:p-7 flex flex-col justify-between transition hover:border-indigo-200 hover:shadow-[0_16px_38px_rgba(15,23,66,0.09)]">
            <div>
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e9f8ef] text-[#15803d] text-xs font-bold mb-5">
                <Leaf className="w-3.5 h-3.5" />
                For New Users
              </div>

              {/* Copy + 3D Steps Illustration */}
              <div className="flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-extrabold text-slate-900 leading-[1.2]">
                    I don&apos;t have a <br className="hidden sm:inline" /> credit history
                  </h2>
                  <p className="mt-3 text-[13.5px] text-slate-600 leading-relaxed">
                    I have never used a credit card or loan. Help me assess my readiness and learn responsible habits
                    first.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-[13.5px] font-medium text-slate-800">
                    {[
                      'Check my credit readiness',
                      'Learn key credit concepts',
                      'Step-by-step first credit path',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#16a34a] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-center pt-1">
                  <NewUserStepsArt />
                </div>
              </div>
            </div>

            {/* Full-Width Deep Navy Button */}
            <div className="mt-7">
              <button
                onClick={selectFirstTime}
                disabled={Boolean(loading)}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#060d2d] hover:bg-[#0e1948] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(6,13,45,0.22)] disabled:opacity-60 transition"
              >
                {loading === 'first_time' ? 'Opening First Credit Path...' : 'Start First Credit Path'}
                {loading !== 'first_time' && <ArrowRight className="w-4 h-4 shrink-0" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OnboardingPage;
