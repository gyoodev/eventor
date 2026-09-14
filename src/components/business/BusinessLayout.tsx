import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BusinessSidebar } from './BusinessSidebar';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  Menu,
  X,
  ShieldCheck,
  Star,
  ArrowUpRight,
  Sparkles,
  Zap,
  Calendar,
  Briefcase,
  Layers,
} from 'lucide-react';

interface BusinessLayoutProps {
  children: React.ReactNode;
  activeTitle?: string;
  activeSubtitle?: string;
  actions?: React.ReactNode;
}

export const BusinessLayout: React.FC<BusinessLayoutProps> = ({
  children,
  activeTitle,
  activeSubtitle,
  actions,
}) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentBiz = storage.getActiveBusiness();
  const currentUser = storage.getCurrentUser();

  const requests = storage.getRequests();

  return (
    <div className="min-h-screen bg-slate-50/70 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Business Status & Quick Action Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={
                    currentBiz?.logoImage ||
                    currentUser?.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                  }
                  alt={currentBiz?.name || 'Business'}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100 shadow-sm"
                />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    {currentBiz?.name || currentUser?.name || 'Бизнес Партньор'}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isBg ? 'Проверен' : 'Verified'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                    <Briefcase className="w-3 h-3 text-cyan-600" />
                    <span>{currentBiz?.categoryName || 'Сватбени услуги'}</span>
                  </span>
                </div>
                <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                  {currentBiz?.tagline || (isBg ? 'Професионални сватбени и празнични услуги' : 'Professional event services')}
                </p>
              </div>
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              aria-label="Toggle Business Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Quick Stats & Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            <Link
              to="/business/leads"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>{isBg ? `${requests.length} Запитвания` : `${requests.length} Leads`}</span>
            </Link>

            <Link
              to="/business/promotions"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-cyan-800 bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 border border-cyan-200/80 transition shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Boost профил' : 'Boost Profile'}</span>
            </Link>

            <Link
              to={`/business/${currentBiz?.slug || currentBiz?.id || 'biz-1'}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition cursor-pointer shadow-2xs"
              title={isBg ? 'Преглед на публичната витрина' : 'View Public Storefront'}
            >
              <span>{isBg ? 'Виж витрината' : 'View Storefront'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
            </Link>

            {actions}
          </div>
        </div>

        {/* Mobile Sidebar Overlay Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden">
            <BusinessSidebar onNavClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Desktop Grid Layout: Left Sidebar + Right Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Navigation Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-24">
            <BusinessSidebar />
          </aside>

          {/* Main Content Body */}
          <main className="lg:col-span-9 xl:col-span-9 space-y-6">
            {/* Optional Context Header */}
            {(activeTitle || activeSubtitle) && (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  {activeTitle && (
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {activeTitle}
                    </h1>
                  )}
                  {activeSubtitle && (
                    <p className="text-slate-500 text-xs sm:text-sm mt-1">
                      {activeSubtitle}
                    </p>
                  )}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
