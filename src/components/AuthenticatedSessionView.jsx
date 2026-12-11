import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  ShieldCheck,
  Loader2,
  Ship,
  AlertTriangle,
} from 'lucide-react';
import { RoleBadge, ROLE_METADATA } from './ui/RoleBadge';
import { authClient } from '../services/authClient';

export function AuthenticatedSessionView({ user, onSignedOut }) {
  const [permissions, setPermissions] = useState(null);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [permissionError, setPermissionError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchServerPermissions() {
      setLoadingPermissions(true);
      setPermissionError('');
      try {
        const result = await authClient.getVerifiedPermissions();
        if (active) {
          setPermissions(result);
        }
      } catch (err) {
        if (active) {
          setPermissionError(err.message || 'Could not verify server permissions.');
        }
      } finally {
        if (active) {
          setLoadingPermissions(false);
        }
      }
    }

    fetchServerPermissions();
    return () => {
      active = false;
    };
  }, [user.id]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await authClient.logout();
      onSignedOut();
    } catch {
      onSignedOut();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const roleInfo = ROLE_METADATA[user.role] || ROLE_METADATA.fisherman;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-emerald-950">
              Authenticated Session Verified
            </p>
            <p className="text-xs leading-relaxed text-emerald-800">
              Your credentials and role permissions have been verified on the BlueBeacon
              server via an HttpOnly session cookie.
            </p>
          </div>
        </div>
      </div>

      {/* Account Summary Card */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
              Signed In Operator
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
              {user.fullName}
            </h2>
            <p className="text-sm text-slate-600">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>

        {(user.vesselName || user.vesselRegistration) && (
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
            <Ship className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <span>
              Vessel:{' '}
              <strong className="font-semibold text-slate-900">
                {user.vesselName || 'Unnamed Vessel'}
              </strong>
              {user.vesselRegistration ? ` (${user.vesselRegistration})` : ''}
            </span>
          </div>
        )}

        <div className="border-t border-slate-200/80 pt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <span>Server-Enforced Role Permissions</span>
          </div>

          {loadingPermissions ? (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Verifying role claims with backend...</span>
            </div>
          ) : permissionError ? (
            <div className="flex items-center gap-2 text-xs text-rose-600">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{permissionError}</span>
            </div>
          ) : (
            <ul className="space-y-1.5 text-xs text-slate-600">
              {(permissions?.capabilities || [roleInfo.description]).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {isLoggingOut ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Signing Out...</span>
          </>
        ) : (
          <>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out Securely</span>
          </>
        )}
      </button>
    </div>
  );
}
