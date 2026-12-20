import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../data/site';
import { SEOHead } from './SEOHead';

const CRM_ADMIN_PASSCODE = '1234';
const CRM_ADMIN_SESSION_KEY = 'funmedia_crm_admin_unlocked_v1';

export function isCrmAdminUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(CRM_ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setCrmAdminUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(CRM_ADMIN_SESSION_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(CRM_ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage restriction errors in private contexts
  }
}

interface CrmAdminGuardProps {
  children: ReactNode;
}

export function CrmAdminGuard({ children }: CrmAdminGuardProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => isCrmAdminUnlocked());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.trim() === CRM_ADMIN_PASSCODE) {
      setCrmAdminUnlocked(true);
      setUnlocked(true);
      setError('');
      setPassword('');
    } else {
      setError('Incorrect password. Please try again.');
    }
  }

  if (!unlocked) {
    return (
      <>
        <SEOHead
          title="CRM Admin Access | Zupee Nepal Influencer CRM"
          description="Protected admin panel for the Zupee Nepal Influencer Tracking CRM."
          canonicalPath="/crm-admin"
          noindex
        />

        <section className="flex min-h-[82vh] items-center justify-center bg-[#0D0A1A] px-4 pt-28 pb-20 text-white sm:px-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/15 bg-[#151129] shadow-2xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#4C2BBF] via-[#7B5CF0] to-[#F5C400]" />
            <div className="p-7 sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <img
                  src={SITE_CONFIG.logoUrl}
                  alt="Funmedia"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto select-none object-contain"
                />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C400]/40 bg-[#F5C400]/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>CRM Admin</span>
                </span>
              </div>

              <h1 className="font-display mt-7 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                Zupee Nepal Influencer CRM
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Enter the CRM admin password to manage the creator roster, approvals, deliverables, legal clearance, and campaign budgets.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                <div>
                  <label
                    htmlFor="crm-admin-password"
                    className="block text-xs font-bold tracking-wider text-white/80 uppercase"
                  >
                    Password
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="crm-admin-password"
                      type={showPassword ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="current-password"
                      autoFocus
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter CRM admin password"
                      className="w-full rounded-xl border border-white/15 bg-[#0D0A1A] px-4 py-3.5 pr-12 text-sm text-white placeholder:text-white/35 focus:border-[#F5C400] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-white/55 transition-colors hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-semibold text-[#F5C400]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4C2BBF] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#5f3dd4]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Unlock CRM Admin</span>
                </button>
              </form>

              <div className="mt-6 border-t border-white/10 pt-5 text-center">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Funmedia Homepage</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return <>{children}</>;
}
