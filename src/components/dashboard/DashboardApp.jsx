import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardShell } from './DashboardShell';
import { OverviewPage } from './pages/OverviewPage';
import { LiveTrackingPage } from './pages/LiveTrackingPage';
import { SosCenterPage } from './pages/SosCenterPage';
import { BoatManagementPage } from './pages/BoatManagementPage';
import { RiskAnalyticsPage } from './pages/RiskAnalyticsPage';
import { ExplainableAiPage } from './pages/ExplainableAiPage';
import { AlertHistoryPage } from './pages/AlertHistoryPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { FeedbackReportsPage } from './pages/FeedbackReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';
import { dashboardClient } from '../../services/dashboardClient';

export function DashboardApp({ user, onUserUpdated, onSignedOut }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await dashboardClient.getNotifications();
      setUnreadCount(res.unreadCount ?? 0);
    } catch {
      // Ignore background count error
    }
  }, []);

  return (
    <DashboardShell
      user={user}
      onSignedOut={onSignedOut}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadCount={unreadCount}
      onRefreshNotifications={refreshNotifications}
    >
      <Routes>
        <Route
          path="/dashboard"
          element={<OverviewPage user={user} searchQuery={searchQuery} />}
        />
        <Route
          path="/tracking"
          element={<LiveTrackingPage searchQuery={searchQuery} />}
        />
        <Route
          path="/sos"
          element={<SosCenterPage user={user} searchQuery={searchQuery} />}
        />
        <Route
          path="/boats"
          element={<BoatManagementPage user={user} searchQuery={searchQuery} />}
        />
        <Route
          path="/analytics"
          element={<RiskAnalyticsPage user={user} />}
        />
        <Route path="/ai-insights" element={<ExplainableAiPage />} />
        <Route
          path="/history"
          element={<AlertHistoryPage user={user} searchQuery={searchQuery} />}
        />
        <Route
          path="/notifications"
          element={<NotificationsPage onNotificationsChanged={setUnreadCount} />}
        />
        <Route path="/feedback" element={<FeedbackReportsPage user={user} />} />
        <Route
          path="/settings"
          element={<SettingsPage user={user} onUserUpdated={onUserUpdated} />}
        />
        <Route path="/support" element={<HelpSupportPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardShell>
  );
}
