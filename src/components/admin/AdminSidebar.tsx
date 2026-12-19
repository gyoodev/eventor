import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  Calendar,
  Tags,
  Megaphone,
  CreditCard,
  Mail,
  FileText,
  Terminal,
  Settings,
  ShieldAlert,
  ArrowUpRight,
  Receipt,
  LayoutTemplate,
  ChevronRight,
} from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { AnimatedIcon, IconOrb } from '../ui/AnimatedIcon';

export const AdminSidebar: React.FC = () => {
  const { isBg } = useTranslation();

  const navItems = [
    { label: isBg ? 'Общ преглед' : 'Overview', icon: LayoutDashboard, path: '/admin' },
    { label: isBg ? 'Транзакции & Плащания' : 'Transactions', icon: Receipt, path: '/admin/transactions' },
    { label: isBg ? 'Потребители' : 'User Directory', icon: Users, path: '/admin/users' },
    { label: isBg ? 'Бизнес профили' : 'Businesses', icon: Building2, path: '/admin/businesses' },
    { label: isBg ? 'Верификации' : 'Verifications', icon: ShieldCheck, path: '/admin/verifications' },
    { label: isBg ? 'Активни събития' : 'Active Events', icon: Calendar, path: '/admin/events' },
    { label: isBg ? 'Категории & Меню CMS' : 'Categories & Menu CMS', icon: Tags, path: '/admin/categories' },
    { label: isBg ? 'Глобални блокове' : 'Site Content CMS', icon: LayoutTemplate, path: '/admin/content' },
    { label: isBg ? 'Промоции & Реклами' : 'Promotions', icon: Megaphone, path: '/admin/promotions' },
    { label: isBg ? 'Абонаментни планове' : 'Subscriptions', icon: CreditCard, path: '/admin/subscriptions' },
    { label: isBg ? 'Имейл шаблони' : 'Email Templates', icon: Mail, path: '/admin/emails' },
    { label: isBg ? 'Одитен журнал' : 'Audit Logs', icon: FileText, path: '/admin/audit' },
    { label: isBg ? 'Системни логове' : 'System Logs', icon: Terminal, path: '/admin/logs' },
    { label: isBg ? 'Настройки' : 'Platform Settings', icon: Settings, path: '/admin/settings' },
  ];

  return (
    <aside className="ep-card p-3 sm:p-4 mb-6 lg:sticky lg:top-24">
      {/* Brand / security header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 mb-3 text-white">
        <div className="pointer-events-none absolute -top-10 -right-8 w-32 h-32 rounded-full bg-rose-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 w-32 h-32 rounded-full bg-cyan-400/15 blur-2xl" />
        <div className="relative flex items-center gap-3">
          <IconOrb icon={ShieldAlert} tone="rose" size="md" animation="glow" />
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-rose-200/90">
              <span className="ep-live-dot" />
              {isBg ? 'Админ портал' : 'Admin Portal'}
            </span>
            <h3 className="font-black text-sm sm:text-base leading-tight mt-0.5 truncate">
              {isBg ? 'Управление на Eventor' : 'Platform Control'}
            </h3>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-lg shadow-rose-600/20 translate-x-0.5'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-0.5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-full bg-white/85 transition-all ${
                      isActive ? 'h-5 opacity-100' : 'h-0 opacity-0'
                    }`}
                  />
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-cyan-50 group-hover:text-cyan-600'
                    }`}
                  >
                    <AnimatedIcon icon={Icon} size="sm" animation={isActive ? 'none' : 'hover'} />
                  </span>
                  <span className="truncate flex-1">{item.label}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-all ${
                      isActive ? 'text-white/80 translate-x-0' : 'text-slate-300 -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-3 mt-3 border-t border-slate-100">
        <Link
          to="/business/dashboard"
          className="group flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200/80 transition-all shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <AnimatedIcon icon={Building2} size="sm" animation="hover" className="text-emerald-600" />
            <span>{isBg ? 'Бизнес панел' : 'Business Panel'}</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>
      </div>
    </aside>
  );
};
