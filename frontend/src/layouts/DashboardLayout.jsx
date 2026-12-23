import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Gauge,
  AlertTriangle,
  CreditCard,
  Clock,
  Target,
  CalendarClock,
  Sparkles,
  MessageSquareText,
  BookOpen,
  User,
  Settings,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { SidebarRocket } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatINR, formatDateShort } from '../utils/formatters';

const PRIMARY_NAV = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Credit Analyzer', to: '/analyzer', icon: ShieldCheck },
  { label: 'What-If Simulator', to: '/simulator', icon: Gauge },
  { label: 'Risk Early Warning', to: '/risk-warning', icon: AlertTriangle },
  { label: 'Minimum Due Calculator', to: '/minimum-due', icon: CreditCard },
  { label: 'Apply or Wait?', to: '/apply-or-wait', icon: Clock },
  { label: 'Goal Mode', to: '/goals', icon: Target },
  { label: 'EMI & Reminders', to: '/emi-reminders', icon: CalendarClock },
  { label: 'Improvement Challenge', to: '/challenge', icon: Sparkles },
  { label: 'AI Financial Coach', to: '/ai-coach', icon: MessageSquareText },
  { label: 'First Credit Path', to: '/first-credit-path', icon: BookOpen },
];

const SECONDARY_NAV = [
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [upcomingAlerts, setUpcomingAlerts] = useState([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    api
      .get('/emi')
      .then((res) => {
        const list = (res.data.emis || []).filter((e) => e.status === 'pending' || e.status === 'overdue');
        setUpcomingAlerts(list.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const allQuickLinks = [...PRIMARY_NAV, ...SECONDARY_NAV].filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const initials = (user?.name || 'CW')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0f163b] via-[#0b1130] to-[#080d25] text-slate-300">
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <button onClick={() => navigate('/dashboard')} className="text-left">
          <BrandLogo compact subtitle="Your Credit Health Partner" />
        </button>
        <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 space-y-0.5 pb-3">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5a67f2] to-[#7467f0] text-white font-bold shadow-[0_6px_18px_rgba(90,103,242,0.4)]'
                    : 'text-slate-200/90 font-semibold hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-3 mx-2 border-t border-white/10" />

        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300/80 hover:text-white hover:bg-white/[0.06]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-300/80 hover:text-rose-300 hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>

      {/* Bottom Promo Card matching reference dashboard */}
      <div className="p-3.5">
        <div
          onClick={() => {
            setSidebarOpen(false);
            navigate('/challenge');
          }}
          className="cursor-pointer rounded-2xl p-4 bg-gradient-to-br from-[#232b64] via-[#1c2254] to-[#171941] border border-indigo-400/20 hover:border-cyanbrand-400/40 transition-all relative overflow-hidden"
        >
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-indigo-500/20 blur-xl" />
          <div className="relative z-10 flex flex-col">
            <div className="mb-1">
              <SidebarRocket />
            </div>
            <h4 className="text-white text-[14px] font-bold leading-snug">Improve Your Credit in 90 Days</h4>
            <p className="text-[11px] text-slate-300/85 mt-1 leading-relaxed">
              Follow a personalized plan and build a stronger financial future.
            </p>
            <div className="mt-3 flex justify-end">
              <span className="w-7 h-7 rounded-full bg-white text-navy-850 flex items-center justify-center shadow">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex dashboard-canvas-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen z-30 shadow-xl">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-[264px] max-w-[85vw] h-full shadow-2xl">{renderSidebarContent()}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 px-4 sm:px-7 py-3.5 bg-[#f3f5fc]/85 backdrop-blur-md border-b border-slate-200/50">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 rounded-xl bg-white border border-slate-200 text-slate-700"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200/80 shadow-sm text-slate-400 text-sm w-72 lg:w-96 transition"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left truncate">Search tools, tips or ask AI...</span>
                <kbd className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                  Ctrl + K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setSearchOpen(true)}
                className="sm:hidden p-2.5 rounded-xl bg-white border border-slate-200/80 text-slate-600"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((p) => !p);
                    setProfileMenuOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-sm text-slate-700 hover:bg-slate-50 transition"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {upcomingAlerts.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-40">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                      <span className="text-sm font-bold text-slate-900">Upcoming Payment Alerts</span>
                      <button
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/emi-reminders');
                        }}
                        className="text-xs font-semibold text-iris-600 hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {upcomingAlerts.length === 0 ? (
                      <p className="text-xs text-slate-500 px-2 py-4 text-center">No pending EMI reminders.</p>
                    ) : (
                      <div className="mt-2 space-y-1.5">
                        {upcomingAlerts.map((a) => (
                          <div key={a._id} className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-800 truncate">{a.paymentName}</p>
                              <p className="text-[11px] text-slate-500">Due {formatDateShort(a.dueDate)}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-bold text-slate-900">{formatINR(a.amount)}</p>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                                  a.status === 'overdue'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {a.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileMenuOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-sm hover:bg-slate-50 transition"
                >
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-iris-500 to-cyanbrand-500 text-white text-xs font-bold flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="hidden sm:inline text-sm font-semibold text-slate-800 max-w-[140px] truncate">
                    {user?.name || 'User'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-40">
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-4 h-4" /> Profile
                    </button>
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-7 py-5">
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </main>
      </div>

      {/* Ctrl+K Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to a tool or ask CreditWise AI..."
                className="flex-1 text-sm outline-none text-slate-800 placeholder:text-slate-400"
              />
              <button onClick={() => setSearchOpen(false)} className="text-xs text-slate-400 hover:text-slate-700">
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {allQuickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                      navigate(item.to);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-indigo-50 hover:text-iris-700 transition"
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
              {searchQuery.trim() && (
                <button
                  onClick={() => {
                    const q = searchQuery.trim();
                    setSearchOpen(false);
                    setSearchQuery('');
                    navigate(`/ai-coach?q=${encodeURIComponent(q)}`);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-iris-500/10 text-iris-700 hover:bg-iris-500/20 font-semibold"
                >
                  <MessageSquareText className="w-4 h-4" />
                  <span>Ask AI Coach: "{searchQuery.trim()}"</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
