import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowRight, Lock, Mail, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await login(values.email, values.password);
      showToast(`Welcome back, ${user.name}!`);
      navigate(user.journeyType === 'unset' ? '/onboarding' : '/dashboard');
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to log in. Please check your credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 hero-navy-bg">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 text-white relative overflow-hidden">
        <Link to="/">
          <BrandLogo subtitle="Your Credit Growth Partner" showDivider />
        </Link>
        <div className="relative z-10 max-w-xl">
          <h1 className="text-5xl xl:text-[54px] font-extrabold leading-[1.1] tracking-tight text-white">
            Your Personal <span className="text-[#19e8e8]">Credit Health</span> Assistant.
          </h1>
          <p className="mt-5 text-base sm:text-[17px] text-slate-200/90 leading-relaxed">
            Log in to track your utilization, simulate life events, calculate repayment costs, and follow your 30-60-90
            day roadmap.
          </p>
          <div className="mt-8 flex items-center gap-3 text-xs text-cyan-200/90 bg-white/5 border border-cyan-400/20 rounded-2xl p-4">
            <ShieldCheck className="w-5 h-5 text-[#19e8e8] shrink-0" />
            We use JWT authentication and bcrypt hashing. We never ask for PAN, Aadhaar, card PINs, or banking passwords.
          </div>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} CreditWise AI</p>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 bg-[#f3f5fc] lg:rounded-l-[36px]">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex justify-center">
            <div className="bg-navy-900 px-5 py-3 rounded-2xl">
              <BrandLogo compact subtitle="Your Credit Growth Partner" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Welcome back</h2>
          <p className="mt-1.5 text-sm text-slate-500">Sign in to access your CreditWise AI dashboard.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-iris-500 focus:ring-2 focus:ring-iris-500/20 outline-none text-sm"
                  {...register('email', { required: 'Email is required' })}
                />
              </div>
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-white border border-slate-200 focus:border-iris-500 focus:ring-2 focus:ring-iris-500/20 outline-none text-sm"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] hover:brightness-105 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-60 transition"
            >
              {submitting ? 'Signing in...' : 'Sign In'} {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to CreditWise AI?{' '}
            <Link to="/register" className="font-bold text-iris-600 hover:underline">
              Create free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
