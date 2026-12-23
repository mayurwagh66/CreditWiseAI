import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowRight, User, Mail, Lock, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const defaultJourney = params.get('journey') === 'first_time' ? 'first_time' : params.get('journey') === 'existing' ? 'existing' : 'unset';
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordVal = watch('password');

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        journeyType: defaultJourney,
      });
      showToast('Account created! Let’s personalize your experience.');
      navigate(user.journeyType === 'first_time' ? '/first-credit-path' : '/onboarding');
    } catch (error) {
      showToast(error.response?.data?.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 hero-navy-bg">
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 text-white">
        <Link to="/">
          <BrandLogo subtitle="Your Credit Growth Partner" showDivider />
        </Link>
        <div className="max-w-xl space-y-7">
          <h1 className="text-5xl xl:text-[54px] font-extrabold leading-[1.1] tracking-tight text-white">
            Build Smarter <span className="text-[#19e8e8]">Credit Habits</span> Starting Today.
          </h1>
          <ul className="space-y-4 text-base sm:text-[17px] font-medium text-slate-200/95">
            {[
              'Supports both existing credit users and first-time beginners',
              'Deterministic EMI, utilization, and interest calculators',
              'Honest, AI-explained insights grounded in your own data',
              'Free simulated demo report ready to explore immediately',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#19e8e8] mt-1 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-400">Your privacy matters. No sensitive IDs or card numbers required.</p>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 bg-[#f3f5fc] lg:rounded-l-[36px]">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex justify-center">
            <div className="bg-navy-900 px-5 py-3 rounded-2xl">
              <BrandLogo compact subtitle="Your Credit Growth Partner" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Create your account</h2>
          <p className="mt-1.5 text-sm text-slate-500">Start understanding and improving your credit health.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Mayur Wagh"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-iris-500 focus:ring-2 focus:ring-iris-500/20 outline-none text-sm"
                  {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'Enter your full name' } })}
                />
              </div>
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>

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
                  type="password"
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-iris-500 focus:ring-2 focus:ring-iris-500/20 outline-none text-sm"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Must be at least 8 characters' },
                  })}
                />
              </div>
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-iris-500 focus:ring-2 focus:ring-iris-500/20 outline-none text-sm"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (v) => v === passwordVal || 'Passwords do not match',
                  })}
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] hover:brightness-105 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-60 transition"
            >
              {submitting ? 'Creating account...' : 'Create Account'} {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-iris-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
