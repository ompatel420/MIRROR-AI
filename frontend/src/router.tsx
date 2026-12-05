/**
 * Mirror AI — Router
 * Implements: App Flow Document (all navigation flows and guard conditions)
 *
 * Tab bar layout (D-12): Home | History | ⬤ Record | Progress | Profile
 * Practice tab HIDDEN for MVP (D-12).
 *
 * Guard conditions (App Flow §3):
 * - Unauthenticated → /auth
 * - First-time user (no goals set) → /goal-picker after auth
 * - Authenticated → /home (hub)
 */

import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppShell from './components/organisms/AppShell';

// Screens
import SplashScreen from './screens/Splash';
import AuthScreen from './screens/Auth';
import GoalPickerScreen from './screens/GoalPicker';
import HomeScreen from './screens/Home';
import RecordScreen from './screens/Record';
import UploadScreen from './screens/Upload';
import ContextPersonaPickerScreen from './screens/ContextPersonaPicker';
import ProcessingScreen from './screens/Processing';
import ReportScreen from './screens/Report';
import HistoryScreen from './screens/History';
import ProgressScreen from './screens/Progress';
import SettingsScreen from './screens/Settings';
import PaywallScreen from './screens/Paywall';

// ─── Auth Guard ────────────────────────────────────────────────────────────────

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <SplashScreen />;
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

// ─── Guest Guard (redirect authenticated users away from /auth) ───────────────

function RequireGuest({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <SplashScreen />;
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return <>{children}</>;
}

// ─── Route Tree ───────────────────────────────────────────────────────────────

export default function Router() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/home" replace />} />

      {/* Auth — public only */}
      <Route
        path="/auth"
        element={
          <RequireGuest>
            <AuthScreen />
          </RequireGuest>
        }
      />

      {/* Goal Picker — protected, first-time flow */}
      <Route
        path="/goal-picker"
        element={
          <RequireAuth>
            <GoalPickerScreen />
          </RequireAuth>
        }
      />

      {/* Paywall — protected (can be reached from anywhere) */}
      <Route
        path="/paywall"
        element={
          <RequireAuth>
            <PaywallScreen />
          </RequireAuth>
        }
      />

      {/* ─── Main App Shell (tab bar) ──────────────────────────────────────── */}
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        {/* Tab bar routes */}
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/progress" element={<ProgressScreen />} />
        <Route path="/record" element={<RecordScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="/report/:sessionId" element={<ReportScreen />} />
      </Route>

      {/* ─── Recording Sub-Flows ────────────────────────────────────────────── */}
      <Route
        path="/upload"
        element={
          <RequireAuth>
            <UploadScreen />
          </RequireAuth>
        }
      />
      <Route
        path="/picker"
        element={
          <RequireAuth>
            <ContextPersonaPickerScreen />
          </RequireAuth>
        }
      />
      <Route
        path="/processing/:sessionId"
        element={
          <RequireAuth>
            <ProcessingScreen />
          </RequireAuth>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
