import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Zap,
  Send,
  CalendarCheck,
  Calendar,
  Layers,
  Image as ImageIcon,
  Sparkles,
  Star,
  MessageSquare,
  TrendingUp,
  Wallet,
  Settings,
  ArrowUpRight,
  ShieldCheck,
  BadgeCheck,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';

interface BusinessSidebarProps {
  onNavClick?: () => void;
}

interface SidebarNavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  exact?: boolean;
  badge?: string | number;
  badgeColor?: string;
  highlight?: boolean;
}

interface SidebarNavGroup {
  groupTitle: string;
  items: SidebarNavItem[];
}

export const BusinessSidebar: React.FC<BusinessSidebarProps> = ({ onNavClick }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const requests = storage.getRequests();
  const offers = storage.getOffers();
  const bookings = storage.getBookings();
  const reviews = storage.getReviews();
  const currentBiz = storage.getActiveBusiness();
  const currentUser = storage.getCurrentUser();

  const pendingOffers = offers.filter((o) => o.status === 'Pending').length;
  const activeBookings = bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS').length;
  const bizReviews = reviews.filter((r) => r.businessId === currentBiz?.id || r.businessId === 'biz-1');

  const navGroups: SidebarNavGroup[] = [
    {
      groupTitle: isBg ? 'Операции & CRM' : 'Core & CRM',
      items: [
        {
          label: isBg ? 'Табло (Dashboard)' : 'Overview',
          icon: LayoutDashboard,
          path: '/business/dashboard',
          exact: true,
        },
        {
          label: isBg ? 'Клиентски запитвания' : 'Qualified Leads',
          icon: Zap,
          path: '/business/leads',
          badge: requests.length > 0 ? requests.length : undefined,
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        },
        {
          label: isBg ? 'Изпратени оферти' : 'Proposals',
          icon: Send,
          path: '/business/offers',
          badge: pendingOffers > 0 ? pendingOffers : undefined,
          badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200',
        },
        {
          label: isBg ? 'Резервации' : 'Bookings',
          icon: CalendarCheck,
          path: '/business/bookings',
          badge: activeBookings > 0 ? activeBookings : undefined,
          badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        },
        {
          label: isBg ? 'Календар & Заетост' : 'Availability Calendar',
          icon: Calendar,
          path: '/business/calendar',
        },
      ],
    },
    {
      groupTitle: isBg ? 'Витрина & Маркетинг' : 'Showcase & Reach',
      items: [
        {
          label: isBg ? 'Ценови пакети' : 'Service Packages',
          icon: Layers,
          path: '/business/packages',
        },
        {
          label: isBg ? 'Портфолио & Галерия' : 'Portfolio Gallery',
          icon: ImageIcon,
          path: '/business/portfolio',
        },
        {
          label: isBg ? 'Промоции & Boost' : 'Promotions & Boost',
          icon: Sparkles,
          path: '/business/promotions',
          highlight: true,
        },
      ],
    },
    {
      groupTitle: isBg ? 'Репутация & Растеж' : 'Reputation & Growth',
      items: [
        {
          label: isBg ? 'Отзиви & Репутация' : 'Reviews & Reputation',
          icon: Star,
          path: '/business/reviews',
          badge: bizReviews.length > 0 ? `${bizReviews.length}` : undefined,
          badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        },
        {
          label: isBg ? 'Съобщения с клиенти' : 'Client Messages',
          icon: MessageSquare,
          path: '/messages',
        },
        {
          label: isBg ? 'Анализи & Funnel' : 'Analytics & Insights',
          icon: TrendingUp,
          path: '/business/analytics',
        },
      ],
    },
    {
      groupTitle: isBg ? 'Финанси & Профил' : 'Finance & Profile',
      items: [
        {
          label: isBg ? 'Приходи & Изплащания' : 'Earnings & Invoices',
          icon: Wallet,
          path: '/business/finances',
        },
        {
          label: isBg ? 'Бизнес настройки' : 'Business Settings',
          icon: Settings,
          path: '/business/settings',
        },
      ],
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-6">
      {/* Business Mini Profile Card */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <img
            src={
              currentBiz?.logoImage ||
              currentUser?.avatar ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
            }
            alt={currentBiz?.name || 'Business'}
            className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/20 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm truncate text-white">
                {currentBiz?.name || currentUser?.name || 'Бизнес Партньор'}
              </span>
              {currentBiz?.verified && (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300">
                <BadgeCheck className="w-3 h-3" />
                {currentBiz?.subscriptionTier || 'PRO'} Partner
              </span>
              {currentBiz?.rating && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-300">
                  <Star className="w-3 h-3 fill-amber-300" />
                  {currentBiz.rating.toFixed(1)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="space-y-5">
        {navGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <h4 className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
              {group.groupTitle}
            </h4>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.exact}
                    onClick={onNavClick}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-600/20'
                          : item.highlight
                          ? 'text-cyan-700 bg-cyan-50/60 hover:bg-cyan-100/80 border border-cyan-200/50'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                          item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Public Storefront Link */}
      <div className="pt-2 border-t border-slate-100">
        <Link
          to={`/business/${currentBiz?.slug || 'biz-1'}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70 transition group"
        >
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">{isBg ? 'Виж профила в сайта' : 'View Public Storefront'}</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>
      </div>
    </div>
  );
};
