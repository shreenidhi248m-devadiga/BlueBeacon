import { useEffect, useState } from 'react';
import { BrandExperience } from './components/BrandExperience';
import { AuthCard } from './components/AuthCard';
import { LegalModal } from './components/ui/LegalModal';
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

  return (
    <div className="min-h-screen bg-slate-100 lg:flex lg:items-center lg:justify-center lg:p-6">
      <main className="grid min-h-screen w-full grid-cols-1 overflow-hidden bg-white lg:min-h-[760px] lg:max-w-[1220px] lg:grid-cols-12 lg:rounded-3xl lg:border lg:border-slate-200/80 lg:shadow-2xl lg:shadow-slate-900/10">
        {/* Left Section — Brand Experience */}
        <div className="lg:col-span-6 flex">
          <BrandExperience />
        </div>

        {/* Right Section — Authentication Form */}
        <div className="lg:col-span-6 flex">
          <div className="flex w-full flex-col justify-between">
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
