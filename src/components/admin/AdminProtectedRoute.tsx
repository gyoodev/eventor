import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { ShieldAlert, LogIn, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

type GuardStatus = 'checking' | 'allowed' | 'denied';

const VERIFY_TIMEOUT_MS = 12_000;

/**
 * Route guard for /admin/* surfaces.
 *
 * The role stored in localStorage is user-editable, so it is only used as a
 * hint. The authoritative check reads the users/{uid} document from Firestore
 * via storage.verifyAdminRole() before any admin page is rendered.
 *
 * Important: `storageService` emits `notify()` on every cache update (including
 * the admin dashboard's own Firestore hydration). Re-verifying on every emit
 * used to flip the guard back to "checking", unmounting the dashboard and
 * re-triggering its data fetch — an endless loading loop. Verification is now
 * cached per user id and never resets an already-allowed session.
 */
export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { language } = useTranslation();
  const location = useLocation();
  const isBg = language === 'bg';

  const [currentUser, setCurrentUser] = useState<User | null>(() => storage.getCurrentUser());
  const [status, setStatus] = useState<GuardStatus>('checking');
  const [retryToken, setRetryToken] = useState(0);

  // uid that passed verification, and uid currently being verified
  const verifiedUidRef = useRef<string | null>(null);
  const deniedUidRef = useRef<string | null>(null);
  const inFlightUidRef = useRef<string | null>(null);
  const statusRef = useRef<GuardStatus>('checking');

  const updateStatus = useCallback((next: GuardStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const runVerify = useCallback(
    async (user: User | null) => {
      if (!user) {
        verifiedUidRef.current = null;
        updateStatus('denied');
        return;
      }

      // Already verified this exact account — keep the mounted page as is.
      if (verifiedUidRef.current === user.id) {
        updateStatus('allowed');
        return;
      }

      // Already rejected this exact account — do not retry on cache notifies.
      if (deniedUidRef.current === user.id) {
        updateStatus('denied');
        return;
      }

      // Do not start a second verification for the same account.
      if (inFlightUidRef.current === user.id) return;
      inFlightUidRef.current = user.id;

      // Only show the full-screen spinner on first check. Subsequent checks
      // keep the current UI mounted to avoid unmount/remount loops.
      if (statusRef.current !== 'allowed') updateStatus('checking');

      let isAdmin = false;
      try {
        isAdmin = await Promise.race([
          storage.verifyAdminRole(),
          new Promise<boolean>((resolve) => {
            setTimeout(() => resolve(false), VERIFY_TIMEOUT_MS);
          }),
        ]);
      } catch (err) {
        console.warn('[Eventor] Admin verification failed:', err);
        isAdmin = false;
      } finally {
        inFlightUidRef.current = null;
      }

      // The signed-in account may have changed while the request was in flight.
      const latest = storage.getCurrentUser();
      if (!latest || latest.id !== user.id) {
        verifiedUidRef.current = null;
        if (!latest) updateStatus('denied');
        return;
      }

      if (isAdmin) {
        verifiedUidRef.current = user.id;
        deniedUidRef.current = null;
        updateStatus('allowed');
      } else {
        verifiedUidRef.current = null;
        deniedUidRef.current = user.id;
        updateStatus('denied');
      }
    },
    [updateStatus]
  );

  useEffect(() => {
    let cancelled = false;

    const check = (user: User | null) => {
      if (cancelled) return;
      setCurrentUser(user);
      void runVerify(user);
    };

    check(storage.getCurrentUser());

    // Only react to identity changes; ignore high-frequency cache notifies.
    const unsubscribe = storage.subscribe(() => {
      const user = storage.getCurrentUser();
      const uid = user?.id ?? null;
      if (uid !== verifiedUidRef.current && uid !== deniedUidRef.current && uid !== inFlightUidRef.current) {
        check(user);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [runVerify, retryToken]);

  if (status === 'checking') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 blur-lg" />
            <div className="absolute inset-0 rounded-2xl border-2 border-cyan-500/20" />
            <div className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-cyan-600 border-r-cyan-400 animate-spin" />
            <ShieldAlert className="absolute inset-0 m-auto w-6 h-6 text-cyan-600 animate-pulse" />
          </div>
          <p className="text-xs font-bold text-slate-500 tracking-wide">
            {isBg ? 'Проверка на достъпа...' : 'Verifying access...'}
          </p>
        </div>
      </div>
    );
  }

  if (status === 'allowed') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50/60 py-12 px-4">
      <div className="w-full max-w-lg">
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8 sm:p-10 text-center">
          <div className="pointer-events-none absolute -top-24 -right-16 w-56 h-56 rounded-full bg-rose-500/10 blur-3xl" />
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-500/25">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200 mb-4">
            {isBg ? 'Админ зона' : 'Admin Area'}
          </span>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-3">
            {isBg ? 'Достъпът е отказан' : 'Access Denied'}
          </h2>

          <p className="text-slate-500 text-sm leading-relaxed mb-6 max-w-sm mx-auto">
            {currentUser
              ? isBg
                ? 'Този профил няма администраторски права. Ако смятате, че това е грешка, свържете се с администратор.'
                : 'This account does not have administrator privileges. If you believe this is a mistake, contact an administrator.'
              : isBg
                ? 'Моля, влезте с администраторски профил, за да достъпите тази страница.'
                : 'Please sign in with an administrator account to access this page.'}
          </p>

          <div className="flex flex-col gap-2.5">
            <Link
              to={currentUser ? '/' : `/login?redirect=${encodeURIComponent(location.pathname)}`}
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all shadow-md shadow-cyan-600/20"
            >
              <LogIn className="w-4 h-4" />
              <span>{currentUser ? (isBg ? 'Към началото' : 'Go Home') : isBg ? 'Вход в профила' : 'Sign In'}</span>
            </Link>

            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  verifiedUidRef.current = null;
                  deniedUidRef.current = null;
                  updateStatus('checking');
                  setRetryToken((n) => n + 1);
                }}
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{isBg ? 'Опитай отново' : 'Retry verification'}</span>
              </button>
            )}

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBg ? 'Обратно към началната страница' : 'Back to Home'}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
