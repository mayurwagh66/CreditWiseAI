import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import CreditAnalyzerPage from './pages/CreditAnalyzerPage';
import SimulatorPage from './pages/SimulatorPage';
import RiskWarningPage from './pages/RiskWarningPage';
import MinimumDuePage from './pages/MinimumDuePage';
import ApplyOrWaitPage from './pages/ApplyOrWaitPage';
import GoalsPage from './pages/GoalsPage';
import EmiRemindersPage from './pages/EmiRemindersPage';
import AiCoachPage from './pages/AiCoachPage';
import ChallengePage from './pages/ChallengePage';
import FirstCreditPathPage from './pages/FirstCreditPathPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f3f5fc]">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-iris-500 border-t-transparent animate-spin mx-auto" />
          <p className="mt-3 text-sm font-semibold text-slate-600">Loading CreditWise AI...</p>
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />

    <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    <Route path="/analyzer" element={<ProtectedRoute><CreditAnalyzerPage /></ProtectedRoute>} />
    <Route path="/simulator" element={<ProtectedRoute><SimulatorPage /></ProtectedRoute>} />
    <Route path="/risk-warning" element={<ProtectedRoute><RiskWarningPage /></ProtectedRoute>} />
    <Route path="/minimum-due" element={<ProtectedRoute><MinimumDuePage /></ProtectedRoute>} />
    <Route path="/apply-or-wait" element={<ProtectedRoute><ApplyOrWaitPage /></ProtectedRoute>} />
    <Route path="/goals" element={<ProtectedRoute><GoalsPage /></ProtectedRoute>} />
    <Route path="/emi-reminders" element={<ProtectedRoute><EmiRemindersPage /></ProtectedRoute>} />
    <Route path="/ai-coach" element={<ProtectedRoute><AiCoachPage /></ProtectedRoute>} />
    <Route path="/challenge" element={<ProtectedRoute><ChallengePage /></ProtectedRoute>} />
    <Route path="/first-credit-path" element={<ProtectedRoute><FirstCreditPathPage /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><ProfileSettingsPage mode="profile" /></ProtectedRoute>} />
    <Route path="/settings" element={<ProtectedRoute><ProfileSettingsPage mode="settings" /></ProtectedRoute>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
