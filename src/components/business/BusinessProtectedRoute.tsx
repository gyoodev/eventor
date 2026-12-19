import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../common/ToastContext';
import { Briefcase, ShieldCheck, LogIn, ArrowLeft, BadgeCheck, Lock } from 'lucide-react';

interface BusinessProtectedRouteProps {
  children: React.ReactNode;
}

export const BusinessProtectedRoute: React.FC<BusinessProtectedRouteProps> = ({ children }) => {
  const { isBg } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState<User | null>(() => storage.getCurrentUser());

  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
    });
  }, []);

  // Allowed roles for business panel
  const isBusinessOrAdmin =
    currentUser &&
    (currentUser.role === 'BUSINESS' ||
      currentUser.role === 'BUSINESS_OWNER' ||
      currentUser.role === 'BUSINESS_MANAGER' ||
      currentUser.role === 'BUSINESS_STAFF' ||
      currentUser.role === 'ADMIN');

  if (isBusinessOrAdmin) {
    const isOnboarding = location.pathname.startsWith('/business/onboarding');
    // If business user without a business, redirect to onboarding wizard unless already there or admin
    if (!isOnboarding && currentUser.role !== 'ADMIN' && !storage.hasBusiness(currentUser.id)) {
      if(storage.businessesFailed)return <p role="alert" className="p-8">{isBg?'Профилът не се зареди. Проверете връзката си.':'Could not load profile. Check your connection.'}</p>;
      if(!storage.businessesReady)return <p role="status" className="p-8">{isBg?'Зареждане на профила…':'Loading profile…'}</p>;
      return <Navigate to="/business/onboarding" replace />;
    }
    return <>{children}</>;
  }

  const handleUpgradeToBusiness = () => {
    if (!currentUser) {
      navigate('/login?redirect=/business/onboarding');
      return;
    }
    const updatedUser: User = {
      ...currentUser,
      role: 'BUSINESS_OWNER',
    };
    storage.updateUser(updatedUser);
    showToast(
      isBg
        ? 'Честито! Вашият профил беше успешно превключен на Бизнес партньор. Настройте вашата първа витрина!'
        : 'Congratulations! Your account role is now Business Partner. Set up your storefront!',
      'success'
    );
    navigate('/business/onboarding');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50/60 py-12 px-4">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8 sm:p-10 text-center">
          {/* Icon */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-cyan-500/25">
            <Lock className="w-8 h-8 text-white" />
          </div>

          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200 mb-4">
            <Briefcase className="w-3 h-3" />
            {isBg ? 'Защитен Бизнес Панел' : 'Vendor Portal Access Gate'}
          </span>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-3">
            {isBg ? 'Достъпът е ограничен' : 'Business Account Required'}
          </h2>

          <p className="text-slate-500 text-sm leading-relaxed mb-6 max-w-sm mx-auto">
            {isBg
              ? 'Бизнес порталът и инструментът за клиентски запитвания са достъпни ексклузивно за регистрирани изпълнители с роля BUSINESS.'
              : 'The Business Vendor Portal and Live Customer Leads CRM are restricted to verified vendors with the BUSINESS role.'}
          </p>

          {/* Current User Info */}
          {currentUser && (
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 mb-6 text-left">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80'}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <div className="font-bold text-slate-900 text-sm truncate">{currentUser.name}</div>
                <div className="text-slate-500 text-xs">
                  {isBg ? 'Текуща роля:' : 'Current Role:'}{' '}
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-700 text-[11px] font-bold">
                    {currentUser.role}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2.5">
            {currentUser ? (
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 active:scale-[0.98] transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
                onClick={handleUpgradeToBusiness}
              >
                <BadgeCheck className="w-4 h-4" />
                <span>{isBg ? 'Активирай Безплатен Бизнес Профил' : 'Activate Free Business Role'}</span>
              </button>
            ) : (
              <Link
                to="/login?redirect=/business/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all shadow-md shadow-cyan-600/20"
              >
                <LogIn className="w-4 h-4" />
                <span>{isBg ? 'Вход за Бизнес Изпълнители' : 'Log In as Business Vendor'}</span>
              </Link>
            )}

            <Link
              to="/verified-partner"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isBg ? 'Научи повече & Стани Верифициран Партньор' : 'Become a Verified Partner'}</span>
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
