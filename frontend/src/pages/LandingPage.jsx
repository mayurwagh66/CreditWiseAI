import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Play,
  ShieldCheck,
  Zap,
  Users,
  BarChart3,
  Calculator,
  Target,
  CalendarClock,
  TrendingUp,
  Sparkles,
  CreditCard,
  X,
  CheckCircle2,
  BookOpen,
  FileText,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const FEATURES = [
  {
    title: 'AI Credit Analyzer',
    desc: 'Analyze your credit health and key factors.',
    icon: BarChart3,
    tint: 'bg-cyan-100/90 text-cyan-600',
    cardBg: 'bg-gradient-to-b from-[#edf8ff] to-white border-cyan-100',
    to: '/analyzer',
  },
  {
    title: 'Minimum Due Trap Calculator',
    desc: 'See the real cost of paying only the minimum.',
    icon: Calculator,
    tint: 'bg-blue-100/90 text-blue-600',
    cardBg: 'bg-gradient-to-b from-[#eef5ff] to-white border-blue-100',
    to: '/minimum-due',
  },
  {
    title: 'Apply or Wait?',
    desc: "Check if it's the right time to apply for a loan or credit card.",
    icon: ShieldCheck,
    tint: 'bg-teal-100/90 text-teal-600',
    cardBg: 'bg-gradient-to-b from-[#edfbf9] to-white border-teal-100',
    to: '/apply-or-wait',
  },
  {
    title: 'Goal Mode',
    desc: 'Plan for goals like home or car loan with a personalized roadmap.',
    icon: Target,
    tint: 'bg-sky-100/90 text-sky-600',
    cardBg: 'bg-gradient-to-b from-[#edf8ff] to-white border-sky-100',
    to: '/goals',
  },
  {
    title: 'EMI & Payment Reminders',
    desc: 'Never miss a payment again with smart alerts.',
    icon: CalendarClock,
    tint: 'bg-indigo-100/90 text-indigo-600',
    cardBg: 'bg-gradient-to-b from-[#eff3ff] to-white border-indigo-100',
    to: '/emi-reminders',
  },
  {
    title: 'Life Event Simulator',
    desc: 'Simulate real-life financial situations and plan ahead.',
    icon: TrendingUp,
    tint: 'bg-emerald-100/90 text-emerald-600',
    cardBg: 'bg-gradient-to-b from-[#eefcf8] to-white border-emerald-100',
    to: '/risk-warning',
  },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f2f8ff] text-slate-900 overflow-x-hidden">
      {/* Dark Glowing Hero Wrapper */}
      <div className="hero-navy-bg relative text-white overflow-hidden">
        {/* Decorative glowing cyan orbital arcs */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          viewBox="0 0 1440 760"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="arcCyan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00d9e0" stopOpacity="0" />
              <stop offset="50%" stopColor="#22e6ea" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-80 610 C 320 430, 880 680, 1520 420" stroke="url(#arcCyan)" strokeWidth="2.5" />
          <path d="M40 650 C 480 480, 960 660, 1480 510" stroke="url(#arcCyan)" strokeWidth="1.2" opacity="0.6" />
          <circle cx="1010" cy="360" r="245" stroke="url(#arcCyan)" strokeWidth="1.5" opacity="0.35" />
        </svg>

        {/* Navbar */}
        <header className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <Link to="/">
            <BrandLogo subtitle="Your Credit Growth Partner" showDivider />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#home" className="text-[#19e8e8] relative py-1">
              Home
              <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#19e8e8] rounded-full" />
            </a>
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
            <a href="#about" className="hover:text-white transition">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#13e8e8] to-[#00cfd9] hover:brightness-110 text-[#031227] text-sm font-bold flex items-center gap-1.5 shadow-[0_0_24px_rgba(19,232,232,0.4)] transition"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <section id="home" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-24 lg:pt-12 lg:pb-32">
          <div className="grid lg:grid-cols-12 gap-10 xl:gap-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 text-[#72f5f7] text-xs font-semibold tracking-wide mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered Credit Assistant
              </div>

              <h1 className="text-3xl sm:text-[42px] xl:text-[48px] font-extrabold leading-[1.12] tracking-tight text-white">
                <span className="whitespace-nowrap">Understand, Improve &amp;</span> <br />
                Manage Your <br />
                <span className="text-[#19e8e8] relative inline-block mt-0.5">
                  Credit Score.
                  <svg
                    viewBox="0 0 280 16"
                    className="absolute left-0 -bottom-2.5 w-full h-3.5 text-[#19e8e8]"
                    fill="none"
                  >
                    <path
                      d="M4 12 C 75 2, 195 2, 276 11"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-7 text-sm sm:text-[16px] text-slate-300/90 leading-relaxed max-w-lg">
                A smart, AI-driven platform to analyze your credit health, avoid costly mistakes, and build a stronger
                financial future.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register"
                  className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#19e8e8] to-[#00cfd9] hover:brightness-110 text-[#031227] font-bold text-sm sm:text-[15px] flex items-center gap-2 shadow-[0_10px_30px_rgba(19,232,232,0.38)] transition"
                >
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setDemoModalOpen(true)}
                  className="px-6 py-3.5 rounded-full border border-white/30 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm sm:text-[15px] flex items-center gap-2.5 transition"
                >
                  <span className="w-6 h-6 rounded-full border border-white/70 flex items-center justify-center">
                    <Play className="w-3 h-3 fill-white ml-0.5" />
                  </span>
                  Watch Demo
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-slate-300/90">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <ShieldCheck className="w-4 h-4 text-[#19e8e8]" /> Secure &amp; Private
                </span>
                <span className="text-white/20">•</span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Zap className="w-4 h-4 text-[#19e8e8]" /> AI-Powered Insights
                </span>
                <span className="text-white/20">•</span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Users className="w-4 h-4 text-[#19e8e8]" /> For Students &amp; Pros
                </span>
              </div>
            </motion.div>

            {/* Right Visual Stage — Zero-Overlap Balanced Layout */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-7 relative flex flex-col items-center gap-4"
            >
              {/* Soft glowing halo behind devices */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[440px] sm:h-[320px] rounded-full bg-cyan-400/20 blur-3xl" />

              {/* Top Floating Metric Chips (aligned cleanly above devices) */}
              <div className="relative z-20 w-full flex flex-wrap items-stretch justify-center lg:justify-between gap-3 px-1">
                <div className="glass-hero-card rounded-2xl px-4 py-2.5 flex-1 min-w-[155px] max-w-[205px]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-cyan-500/20 text-[#22e6ea] flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10.5px] text-slate-300 leading-tight">Credit Utilization</p>
                      <p className="text-lg font-extrabold text-white leading-tight">60%</p>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-[#19e8e8] to-sky-400" />
                  </div>
                </div>

                <div className="glass-hero-card rounded-2xl px-4 py-2.5 flex-1 min-w-[155px] max-w-[205px]">
                  <div className="flex items-center justify-between gap-2">
                    <TrendingUp className="w-4 h-4 text-[#19e8e8]" />
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      ↑ +18 pts
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-300 mt-1">
                    Credit Score <span className="opacity-65">(Demo)</span>
                  </p>
                  <p className="text-xl font-extrabold text-white leading-none mt-0.5">720</p>
                </div>

                <div className="glass-hero-card rounded-2xl px-4 py-2.5 flex items-center gap-2.5 flex-1 min-w-[150px] max-w-[195px]">
                  <span className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[10.5px] text-slate-300 leading-tight">Financial Health</p>
                    <p className="text-base font-extrabold text-emerald-400 leading-tight mt-0.5">Good</p>
                  </div>
                </div>
              </div>

              {/* Center Devices Row: Laptop + Mobile cleanly side-by-side */}
              <div className="relative z-10 w-full flex flex-col md:flex-row items-center md:items-end justify-center gap-4">
                {/* Laptop Mockup */}
                <div className="w-full md:flex-1 max-w-[490px]">
                  <div className="rounded-t-2xl p-2 bg-gradient-to-b from-slate-600/80 to-slate-800/90 border border-white/25 shadow-2xl">
                    <div className="rounded-xl bg-[#07142b] overflow-hidden border border-cyan-500/20 grid grid-cols-12 min-h-[258px]">
                      {/* Mini sidebar — 100% readable */}
                      <div className="col-span-4 bg-[#061026] p-3 border-r border-white/10 space-y-1.5">
                        <div className="text-[11px] font-bold text-white flex items-center gap-1.5 mb-2">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#19e8e8] shrink-0" />
                          <span className="truncate">CreditWise AI</span>
                        </div>
                        {['Dashboard', 'Credit Analyzer', 'Simulator', 'Apply or Wait?', 'Goal Mode', 'EMI Reminders'].map(
                          (lbl, i) => (
                            <div
                              key={lbl}
                              className={`text-[9.5px] px-2 py-1.5 rounded-md font-medium truncate ${
                                i === 0
                                  ? 'bg-gradient-to-r from-[#14e6e6] to-[#0891b2] text-[#031227] font-bold'
                                  : 'text-slate-300/80'
                              }`}
                            >
                              {lbl}
                            </div>
                          )
                        )}
                      </div>
                      {/* Mini main dashboard */}
                      <div className="col-span-8 p-3.5 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-white">Welcome back 👋</p>
                            <p className="text-[8.5px] text-slate-400">Your credit health overview</p>
                          </div>
                          <span className="w-5 h-5 rounded-full bg-cyan-500/30 border border-cyan-400/50" />
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 items-center">
                          <div className="rounded-lg bg-white/[0.04] border border-white/10 p-2 text-center">
                            <svg viewBox="0 0 120 72" className="w-full h-14 mx-auto">
                              <defs>
                                <linearGradient id="miniArc" x1="0" y1="1" x2="1" y2="0">
                                  <stop offset="0%" stopColor="#eab308" />
                                  <stop offset="100%" stopColor="#22c55e" />
                                </linearGradient>
                              </defs>
                              <path
                                d="M14 60 A 46 46 0 0 1 106 60"
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="10"
                                strokeLinecap="round"
                              />
                              <path
                                d="M14 60 A 46 46 0 0 1 92 26"
                                fill="none"
                                stroke="url(#miniArc)"
                                strokeWidth="10"
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="-mt-7 text-xl font-extrabold text-white">720</div>
                            <span className="inline-block mt-0.5 text-[8px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                              Good
                            </span>
                          </div>
                          <div className="rounded-lg bg-white/[0.04] border border-white/10 p-2.5">
                            <p className="text-[9px] text-slate-300">Credit Utilization</p>
                            <p className="text-lg font-extrabold text-white">60%</p>
                            <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div className="h-full w-3/5 rounded-full bg-[#19e8e8]" />
                            </div>
                          </div>
                        </div>
                        <div className="rounded-lg bg-cyan-500/10 border border-cyan-400/25 px-3 py-2 flex items-center justify-between">
                          <div>
                            <p className="text-[9px] font-bold text-white">Next Action</p>
                            <p className="text-[8px] text-cyan-100/80">Reduce card utilization below 30%</p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#19e8e8] shrink-0" />
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Laptop base */}
                  <div className="h-3 mx-auto w-[104%] -ml-[2%] rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-lg" />
                </div>

                {/* Mobile Mockup — 100% readable, zero occlusion */}
                <div className="hidden md:block w-[158px] shrink-0 rounded-[24px] p-1.5 bg-gradient-to-b from-slate-500 to-slate-800 border border-white/30 shadow-2xl">
                  <div className="rounded-[19px] bg-[#061229] p-3 space-y-2 text-white">
                    <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-1" />
                    <div className="text-center text-[11px] font-extrabold">
                      CreditWise <span className="text-[#19e8e8]">AI</span>
                    </div>
                    {['AI Financial Coach', 'Minimum Due Calc', 'Apply or Wait?', 'Goal Mode'].map((item) => (
                      <div
                        key={item}
                        className="rounded-lg bg-white/[0.06] border border-cyan-400/20 px-2.5 py-2 text-[9px] font-medium flex items-center justify-between gap-1"
                      >
                        <span className="truncate">{item}</span>
                        <span className="text-cyan-300 shrink-0">›</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clean Bottom Metric Pill (no overlap with laptop sidebar) */}
              <div className="relative z-20 w-full flex justify-center md:justify-start pl-1">
                <div className="glass-hero-card rounded-2xl px-4 py-2.5 inline-flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-cyan-500/20 text-[#22e6ea] flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[11px] text-slate-300 font-medium">Monthly EMI</span>
                    <span className="text-base font-extrabold text-white">₹8,000</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-[#72f5f7] border border-cyan-400/25">
                      On Time
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Curved White Wave Transition matching Image 1 */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-16 sm:h-24 text-[#f2f8ff]"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d="M0,78 C360,18 680,108 1020,76 C1220,56 1360,28 1440,12 L1440,120 L0,120 Z" />
        </svg>
      </div>

      {/* Our Powerful Features */}
      <section id="features" className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-4">
            <span className="h-0.5 w-10 bg-cyan-400 rounded-full" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Our Powerful Features</h2>
            <span className="h-0.5 w-10 bg-cyan-400 rounded-full" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Everything you need to understand, plan and improve your credit health.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                onClick={() => navigate('/register')}
                className={`group cursor-pointer rounded-2xl border p-5 flex flex-col justify-between shadow-card hover:shadow-soft hover:border-cyan-200 transition-colors ${feat.cardBg}`}
              >
                <div>
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${feat.tint}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="text-[15px] font-bold text-slate-900 leading-snug">{feat.title}</h3>
                  <p className="mt-2 text-[12.5px] text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
                <div className="mt-4 flex justify-end">
                  <ArrowRight className="w-4 h-4 text-slate-700 group-hover:translate-x-1 group-hover:text-cyan-600 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works — Two Main User Journeys */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Designed for Every Starting Point
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Whether you already manage credit accounts or are completely new to credit, CreditWise AI adapts to you.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-surface p-7 hover:shadow-soft transition">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-11 h-11 rounded-xl bg-indigo-100 text-iris-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-iris-600">Journey A</span>
                <h3 className="text-lg font-bold text-slate-900">I Already Have a Credit History</h3>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
                'Upload your credit report PDF or try clearly labeled simulated demo data.',
                'Extract & normalize utilization, active loans, enquiries, and repayment history.',
                'Simulate utilization changes, life events, and loan readiness with deterministic math.',
                'Follow AI-explained recommendations and a 30-60-90 day improvement plan.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/register?journey=existing"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-iris-600 hover:text-iris-700"
            >
              Start with Credit History <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card-surface p-7 hover:shadow-soft transition">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-11 h-11 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700">Journey B</span>
                <h3 className="text-lg font-bold text-slate-900">I Don&apos;t Have a Credit History</h3>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
                'No fake credit scores — displays "No established credit history" transparently.',
                'Complete a personal income, expense, EMI & savings readiness assessment.',
                'Follow the beginner-friendly First Credit Path education lessons.',
                'Build strong financial habits before applying for your first credit card.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/register?journey=first_time"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-cyan-700 hover:text-cyan-800"
            >
              Explore First Credit Path <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* About / Transparency Banner */}
      <section id="about" className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-r from-[#0a1230] via-[#101c49] to-[#08223d] text-white p-8 sm:p-10 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#19e8e8]">Built for Trust</span>
            <h3 className="mt-1.5 text-2xl font-extrabold">Deterministic Math. Honest AI Guidance.</h3>
            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
              CreditWise AI computes every EMI, utilization ratio, interest projection, and cash-flow buffer on our
              backend using audited formulas. Google Gemini explains your verified numbers in simple language without
              inventing credit scores or promising guaranteed approvals. We never request PAN, Aadhaar, card PINs, or
              banking passwords.
            </p>
          </div>
          <Link
            to="/register"
            className="shrink-0 px-6 py-3 rounded-full bg-gradient-to-r from-[#19e8e8] to-[#00cfd9] text-[#031227] font-bold text-sm flex items-center gap-2 shadow-lg hover:brightness-110 transition"
          >
            Create Free Account <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050b1f] text-slate-400 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo compact subtitle="Understand Your Credit. Improve Your Financial Future." />
          <p className="text-xs text-center sm:text-right">
            Educational fintech prototype. Simulated demo reports are clearly labeled and are not official bureau scores.
          </p>
        </div>
      </footer>

      {/* Demo Preview Modal */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDemoModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600">Interactive Tour</span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">Try CreditWise AI in 30 Seconds</h3>
              </div>
              <button
                onClick={() => setDemoModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>
                Create a free local account, then click <strong>Load Simulated Demo Report</strong> inside the Credit
                Analyzer to explore all 8 modules with realistic labeled demo data:
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {[
                  'AI Credit Health Analyzer',
                  'What-If Utilization Simulator',
                  'Risk Early Warning Engine',
                  'Minimum Due Trap Calculator',
                  'Apply or Wait? Checker',
                  'Goal Mode + 90-Day Challenge',
                ].map((m) => (
                  <div key={m} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 font-semibold text-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDemoModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <Link
                to="/register"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white text-sm font-bold flex items-center gap-1.5"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
