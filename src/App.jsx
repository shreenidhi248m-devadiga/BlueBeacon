import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { BrandExperience } from './components/BrandExperience';
import { AuthCard } from './components/AuthCard';
import { LegalModal } from './components/ui/LegalModal';
import { DashboardApp } from './components/dashboard/DashboardApp';
import { authClient } from './services/authClient';

export default function App() {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [legalDoc, setLegalDoc] = useState(null); // 'terms' | 'privacy' | null

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const data = await authClient.getSession(controller.signal);
        if (data?.authenticated && data.user) {
          setUser(data.user);
        }
      } catch {
        // Backend unavailable or unauthenticated; fall back cleanly to Sign In
      } finally {
        if (!controller.signal.aborted) {
          setIsCheckingSession(false);
        }
      }
    }

    loadSession();
    return () => controller.abort();
  }, []);

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
        <p className="text-sm font-medium">Verifying BlueBeacon session...</p>
      </div>
    );
  }

  if (user) {
    return (
      <BrowserRouter>
        <DashboardApp
          user={user}
          onUserUpdated={setUser}
          onSignedOut={() => setUser(null)}
        />
      </BrowserRouter>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex lg:h-screen lg:items-center lg:justify-center lg:overflow-hidden lg:p-4">
      <main className="grid min-h-screen w-full grid-cols-1 overflow-hidden bg-white lg:h-full lg:max-h-[820px] lg:min-h-0 lg:max-w-[1200px] lg:grid-cols-12 lg:rounded-3xl lg:border lg:border-slate-200/80 lg:shadow-2xl lg:shadow-slate-900/10">
        {/* Left Section — Brand Experience */}
        <div className="flex min-h-0 lg:col-span-6">
          <BrandExperience />
        </div>

        {/* Right Section — Authentication Form */}
        <div className="flex min-h-0 lg:col-span-6">
          <div className="flex min-h-0 w-full flex-col justify-between lg:overflow-y-auto">
            <AuthCard
              user={user}
              isCheckingSession={isCheckingSession}
              onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)}
              onSignedOut={() => setUser(null)}
              onOpenLegal={(docType) => setLegalDoc(docType)}
            />
          </div>
        </div>
      </main>

      <LegalModal documentType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
