import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { ShieldAlert, LogIn, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Route guard for /admin/* surfaces.
 *
 * The role stored in localStorage is user-editable, so it is only used as a
 * hint. The authoritative check reads the users/{uid} document from Firestore
 * via storage.verifyAdminRole() before any admin page is rendered.
 */
export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { language } = useTranslation();
  const location = useLocation();
  const isBg = language === 'bg';

  const [currentUser, setCurrentUser] = useState<User | null>(() => storage.getCurrentUser());
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking');

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      const user = storage.getCurrentUser();
      setCurrentUser(user);

      if (!user) {
        if (!cancelled) setStatus('denied');
        return;
      }

      if (!cancelled) setStatus('checking');
      const isAdmin = await storage.verifyAdminRole();
      if (!cancelled) setStatus(isAdmin ? 'allowed' : 'denied');
    };

    verify();

    const unsubscribe = storage.subscribe(() => {
      verify();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-500">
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
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8 sm:p-10 text-center">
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
