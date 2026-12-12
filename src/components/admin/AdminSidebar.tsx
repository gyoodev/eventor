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
} from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm mb-6">
      <div className="p-3 mb-2 border-b border-slate-100">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 mb-2">
          <ShieldAlert className="w-3 h-3 text-rose-600" />
          <span>{isBg ? 'Админ портал' : 'Admin Portal'}</span>
        </span>
        <h3 className="font-black text-slate-900 text-base">
          {isBg ? 'Управление на Eventor' : 'Platform Control'}
        </h3>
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
                `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-md shadow-rose-600/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-3 mt-3 border-t border-slate-100">
        <Link
          to="/business/dashboard"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100/90 border border-emerald-200/80 transition-all group shadow-2xs"
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{isBg ? 'Бизнес панел' : 'Business Panel'}</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>
      </div>
    </div>
  );
};
