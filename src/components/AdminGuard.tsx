import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../data/site';
import { SEOHead } from './SEOHead';

const ADMIN_PASSCODE = '1234';
const ADMIN_SESSION_KEY = 'funmedia_admin_unlocked_v1';

export function isAdminUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage restriction errors in private contexts
  }
}

interface AdminGuardProps {
  children: ReactNode;
  showAdminBar?: boolean;
}

export function AdminGuard({ children, showAdminBar = false }: AdminGuardProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminUnlocked());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.trim() === ADMIN_PASSCODE) {
      setAdminUnlocked(true);
      setUnlocked(true);
      setError('');
      setPassword('');
    } else {
      setError('Incorrect password. Please try again.');
    }
  }

  function handleLock() {
    setAdminUnlocked(false);
    setUnlocked(false);
    setPassword('');
    setError('');
  }

  if (!unlocked) {
    return (
      <>
        <SEOHead
          title="Admin Access | Funmedia Nepal"
          description="Protected Funmedia admin area for internal client proposals."
          canonicalPath="/admin"
          noindex
        />

        <section className="flex min-h-[82vh] items-center justify-center bg-[#090909] px-4 pt-28 pb-20 text-white sm:px-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/15 bg-[#121214] shadow-2xl">
            <div className="h-1.5 w-full bg-[#FF4F17]" />
            <div className="p-7 sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <img
                  src={SITE_CONFIG.logoUrl}
                  alt="Funmedia"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto select-none object-contain"
                />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4F17]/40 bg-[#FF4F17]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#FF4F17] uppercase">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Admin Area</span>
                </span>
              </div>

              <h1 className="font-display mt-7 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                Client Proposals Vault
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Enter the admin password to access confidential client proposals and downloadable proposal PDFs.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold tracking-wider text-white/80 uppercase"
                  >
                    Password
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="current-password"
                      autoFocus
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter admin password"
                      className="w-full rounded-xl border border-white/15 bg-[#090909] px-4 py-3.5 pr-12 text-sm text-white placeholder:text-white/35 focus:border-[#FF4F17] focus:outline-none"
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
                  <p role="alert" className="text-xs font-semibold text-[#FF4F17]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF4F17] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#e54310]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Unlock Proposals</span>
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

  return (
    <>
      {showAdminBar && (
        <div className="border-b border-white/15 bg-[#121214] pt-24 pb-3 text-white sm:pt-28 print:hidden">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-white/85 uppercase transition-colors hover:text-[#FF4F17]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
              <span>All Admin Proposals</span>
            </Link>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 uppercase transition-colors hover:border-[#FF4F17] hover:text-[#FF4F17]"
            >
              <LogOut className="h-3 w-3" aria-hidden="true" />
              <span>Lock Admin</span>
            </button>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
