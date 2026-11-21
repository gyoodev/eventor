import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User, NotificationItem, Category, Business, NavMenuItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { EventorLogo } from './EventorLogo';
import {
  Sparkles,
  ChevronDown,
  ChevronRight,
  MapPin,
  Calendar,
  Calculator,
  ShieldCheck,
  Building2,
  Plus,
  Bell,
  User as UserIcon,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Send,
  LayoutDashboard,
  Tag,
  Layers,
  Globe,
  Camera,
  Video,
  Music,
  Utensils,
  Flower2,
} from 'lucide-react';

const getCategoryIconComponent = (slug?: string) => {
  switch (slug) {
    case 'photography':
      return Camera;
    case 'videography':
      return Video;
    case 'music-djs':
    case 'djs-music':
      return Music;
    case 'catering':
      return Utensils;
    case 'venues':
      return Building2;
    case 'decor-flowers':
    case 'decoration':
      return Flower2;
    default:
      return Layers;
  }
};

type OpenGroup = 'explore' | 'planning' | 'business' | null;

export const Navbar: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [currentUser, setCurrentUser] = useState<User | null>(storage.getCurrentUser());
  const [notifications, setNotifications] = useState<NotificationItem[]>(storage.getNotifications());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [navMenu, setNavMenu] = useState<NavMenuItem[]>(() => storage.getNavigationMenu());
  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [openGroup, setOpenGroup] = useState<OpenGroup>(null);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const navCenterRef = useRef<HTMLDivElement>(null);

  // Subscribe to storage changes
  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setNotifications(storage.getNotifications());
      setCategories(storage.getCategories());
      setNavMenu(storage.getNavigationMenu());
      setBusinesses(storage.getBusinesses());
    });
  }, []);

  // Condense navbar on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Escape key to close open menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroup(null);
        setShowNotifs(false);
        setShowUserMenu(false);
        setShowMobileNav(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside listener for dropdown menus
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navCenterRef.current && !navCenterRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenGroup(null);
    setShowNotifs(false);
    setShowUserMenu(false);
    setShowMobileNav(false);
  }, [location.pathname]);

  const unreadNotifs = notifications.filter((n) => !n.read);

  const handleLogout = () => {
    storage.logout();
    setCurrentUser(null);
    setShowUserMenu(false);
    setShowMobileNav(false);
    navigate('/login');
  };

  const handleNotifClick = (item: NotificationItem) => {
    storage.markNotificationAsRead(item.id);
    setShowNotifs(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  const toggleGroup = (group: OpenGroup) => {
    setOpenGroup((prev) => (prev === group ? null : group));
    setShowNotifs(false);
    setShowUserMenu(false);
  };

  // Dynamic nav items from CMS
  const planningItems = navMenu.filter((i) => i.group === 'planning' && i.isActive);
  const businessItems = navMenu.filter((i) => i.group === 'business' && i.isActive);

  return (
    <header className="sticky top-0 z-40 transition-all duration-200">
      {/* Redesigned Glassmorphic Main Navbar */}
      <nav
        className={`w-full backdrop-blur-xl border-b transition-all duration-200 ${
          isScrolled
            ? 'bg-white/95 shadow-md py-2 border-slate-200'
            : 'bg-white/90 py-3 border-slate-100'
        }`}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          {/* Brand Logo with Modern Vector Brand Mark */}
          <EventorLogo size="md" clickable={true} className="mr-6 shrink-0" />

          {/* Centered Logical Navigation Groups */}
          <div className="hidden xl:flex items-center gap-2 flex-1" ref={navCenterRef}>
            <div className="flex items-center gap-1">
              {/* GROUP 1: EXPLORE & CATEGORIES (Mega Menu) */}
              <div className="relative">
                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    openGroup === 'explore' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  onClick={() => toggleGroup('explore')}
                >
                  <span>{t('nav.exploreGroup')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openGroup === 'explore' ? 'rotate-180' : ''}`} />
                </button>

                {openGroup === 'explore' && (
                  <div className="absolute left-0 mt-2.5 w-[660px] bg-white border border-slate-200 rounded-3xl shadow-2xl p-5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="grid grid-cols-12 gap-5">
                      {/* Left: Top Service Categories */}
                      <div className="col-span-7 border-r border-slate-100 pr-4">
                        <div className="flex justify-between items-center mb-3 px-1">
                          <span className="uppercase font-bold text-slate-400 text-[11px] tracking-wider">
                            {t('nav.allCategories')}
                          </span>
                          <Link
                            to="/businesses"
                            className="text-xs text-cyan-600 hover:text-cyan-700 hover:underline font-bold transition-colors cursor-pointer"
                            onClick={() => setOpenGroup(null)}
                          >
                            {language === 'bg' ? `Всички (${categories.length})` : `View All (${categories.length})`} →
                          </Link>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {categories.slice(0, 6).map((cat) => {
                            const catName = language === 'bg' ? (cat.nameBg || cat.name) : (cat.nameEn || cat.name);
                            const catDesc = language === 'bg' ? (cat.descriptionBg || cat.description) : (cat.descriptionEn || cat.description);
                            const IconComp = getCategoryIconComponent(cat.slug);
                            return (
                              <Link
                                key={cat.id}
                                to={`/category/${cat.slug || cat.id}`}
                                className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-colors group cursor-pointer"
                                onClick={() => setOpenGroup(null)}
                              >
                                <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all duration-200">
                                  <IconComp className="w-4 h-4" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                  <div className="font-bold text-slate-800 text-sm truncate group-hover:text-cyan-700 transition-colors">
                                    {catName}
                                  </div>
                                  <div className="text-slate-400 text-xs truncate">
                                    {catDesc}
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-0.5 transition-all" />
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Popular Cities & RFQ Card */}
                      <div className="col-span-5 flex flex-col justify-between">
                        <div>
                          <span className="uppercase font-bold text-slate-400 text-[11px] tracking-wider block mb-2 px-1">
                            {t('nav.popularCities')}
                          </span>
                          <div className="flex flex-col gap-1 mb-3">
                            {[
                              { name: language === 'bg' ? 'София' : 'Sofia', param: 'Sofia', count: '640+' },
                              { name: language === 'bg' ? 'Пловдив' : 'Plovdiv', param: 'Plovdiv', count: '380+' },
                              { name: language === 'bg' ? 'Варна' : 'Varna', param: 'Varna', count: '310+' },
                              { name: language === 'bg' ? 'Бургас' : 'Burgas', param: 'Burgas', count: '220+' },
                            ].map((city) => (
                              <Link
                                key={city.param}
                                to={`/businesses?city=${encodeURIComponent(city.param)}`}
                                className="flex items-center justify-between p-2 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-cyan-700 text-xs font-semibold transition-colors group cursor-pointer"
                                onClick={() => setOpenGroup(null)}
                              >
                                <span className="flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-600 transition-colors" />
                                  <span>{city.name}</span>
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 group-hover:bg-cyan-50 group-hover:text-cyan-700 transition-colors">
                                  {city.count}
                                </span>
                              </Link>
                            ))}
                            <Link
                              to="/businesses"
                              className="flex items-center gap-1.5 p-2 rounded-xl text-cyan-600 hover:bg-cyan-50 text-xs font-semibold transition-colors cursor-pointer"
                              onClick={() => setOpenGroup(null)}
                            >
                              <MapPin className="w-3.5 h-3.5 text-cyan-600" />
                              <span>{language === 'bg' ? 'Всички 28 области →' : 'All 28 Provinces →'}</span>
                            </Link>
                          </div>
                        </div>

                        {/* Instant RFQ mini banner */}
                        <div className="rounded-2xl p-4 text-white relative overflow-hidden bg-gradient-to-br from-cyan-600 to-teal-700 shadow-md">
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950 mb-2">
                            {language === 'bg' ? 'БЪРЗО ЗАПИТВАНЕ' : 'INSTANT RFQ'}
                          </span>
                          <h6 className="font-bold text-white text-sm mb-1">
                            {language === 'bg' ? 'Организирате събитие?' : 'Planning an Event?'}
                          </h6>
                          <p className="text-cyan-50/85 text-xs mb-3 line-clamp-2 leading-relaxed">
                            {language === 'bg' ? 'Публикувайте запитване и сравнете топ оферти.' : 'Post your needs and compare verified quotes.'}
                          </p>
                          <Link
                            to="/events/new"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl w-full text-xs font-bold transition-all shadow-sm cursor-pointer"
                            onClick={() => setOpenGroup(null)}
                          >
                            <Plus className="w-3.5 h-3.5 text-cyan-600" />
                            <span>{t('nav.createEvent')}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* GROUP 2: PLANNING & HOST TOOLS (Dropdown) */}
              <div className="relative">
                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    openGroup === 'planning' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  onClick={() => toggleGroup('planning')}
                >
                  <span>{t('nav.planningGroup')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openGroup === 'planning' ? 'rotate-180' : ''}`} />
                </button>

                {openGroup === 'planning' && (
                  <div className="absolute left-0 mt-2.5 w-72 bg-white border border-slate-200 rounded-3xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex flex-col gap-1">
                      {planningItems.map((item) => (
                        <Link
                          key={item.id}
                          to={item.path}
                          className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors"
                          onClick={() => setOpenGroup(null)}
                        >
                          <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                              <span>{language === 'bg' ? item.labelBg : (item.labelEn || item.labelBg)}</span>
                              {item.badge && (
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-400 text-[11px] truncate">
                              {language === 'bg' ? item.subtextBg : (item.subtextEn || item.subtextBg)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* GROUP 3: FOR BUSINESSES (Dropdown) */}
              <div className="relative">
                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    openGroup === 'business' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  onClick={() => toggleGroup('business')}
                >
                  <span>{t('nav.businessGroup')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openGroup === 'business' ? 'rotate-180' : ''}`} />
                </button>

                {openGroup === 'business' && (
                  <div className="absolute left-0 mt-2.5 w-72 bg-white border border-slate-200 rounded-3xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex flex-col gap-1">
                      {businessItems.map((item) => (
                        <Link
                          key={item.id}
                          to={item.path}
                          className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors"
                          onClick={() => setOpenGroup(null)}
                        >
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                              <span>{language === 'bg' ? item.labelBg : (item.labelEn || item.labelBg)}</span>
                              {item.badge && (
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-400 text-[11px] truncate">
                              {language === 'bg' ? item.subtextBg : (item.subtextEn || item.subtextBg)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Suite & Controls */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            {/* Notifications Bell - only for logged-in users */}
            {currentUser && (
            <div className="relative">
              <button
                type="button"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-cyan-700 relative flex items-center justify-center transition-colors cursor-pointer shrink-0"
                onClick={() => {
                  setShowNotifs(!showNotifs);
                  setShowUserMenu(false);
                }}
                title={language === 'bg' ? 'Известия' : 'Notifications'}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-600 ring-2 ring-white"></span>
                )}
              </button>

              {/* Notifications Flyout Drawer */}
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-3.5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-cyan-600" />
                      <span className="font-bold text-slate-800 text-xs">
                        {language === 'bg' ? 'Известия' : 'Notifications'}
                      </span>
                      {unreadNotifs.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-600 text-white font-bold text-[10px]">
                          {unreadNotifs.length}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-400 text-[11px]">
                      {language === 'bg' ? 'В реално време' : 'Real-time'}
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        {language === 'bg' ? 'Няма нови известия' : 'No notifications yet'}
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 border-b border-slate-100 transition-colors cursor-pointer ${
                            !n.read ? 'bg-cyan-50/50' : 'hover:bg-slate-50'
                          }`}
                          onClick={() => handleNotifClick(n)}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5">
                              <Tag className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 overflow-hidden">
                              <div className="font-semibold text-slate-800 text-xs">{n.title}</div>
                              <div className="text-slate-500 text-[11px] truncate">{n.message}</div>
                              <div className="text-slate-400 text-[10px] mt-0.5">{n.createdAt}</div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            )}

            {/* User Profile Or Guest Auth */}
            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  className="flex items-center gap-1.5 p-1 sm:pl-2 sm:pr-3 rounded-full bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors cursor-pointer"
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifs(false);
                  }}
                  aria-label="User Account Menu"
                >
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-white shrink-0"
                  />
                  <span className="hidden sm:inline-block font-bold text-slate-800 text-xs max-w-24 truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full bg-cyan-600 text-white font-bold text-[9px]">
                    {currentUser.role === 'ADMIN' ? 'Admin' : currentUser.role === 'BUSINESS_OWNER' ? 'Pro' : 'Host'}
                  </span>
                  <ChevronDown className="hidden sm:inline-block w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-3xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <div className="font-bold text-slate-800 text-xs truncate">{currentUser.name}</div>
                      <div className="text-slate-400 text-[11px] truncate">{currentUser.email}</div>
                    </div>

                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <UserIcon className="w-4 h-4 text-cyan-600" />
                      <span>{t('nav.profile')}</span>
                    </Link>

                    <Link
                      to="/requests"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Send className="w-4 h-4 text-cyan-600" />
                      <span>{language === 'bg' ? 'Моите запитвания' : 'My Requests'}</span>
                    </Link>

                    <Link
                      to="/my-events"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Calendar className="w-4 h-4 text-cyan-600" />
                      <span>{language === 'bg' ? 'Моите събития' : 'My Events'}</span>
                    </Link>

                    {(currentUser.role === 'BUSINESS_OWNER' || currentUser.role === 'ADMIN' || currentUser.role === 'BUSINESS') && (
                      <Link
                        to="/business/dashboard"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-emerald-50 text-emerald-700 text-xs font-semibold"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'bg' ? 'Бизнес панел' : 'Business Dashboard'}</span>
                      </Link>
                    )}

                    {currentUser.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-rose-50 text-rose-700 text-xs font-semibold"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <LayoutDashboard className="w-4 h-4 text-rose-600" />
                        <span>{language === 'bg' ? 'Админ панел' : 'Admin Panel'}</span>
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1"></div>

                    {/* Language Switcher in Profile Dropdown */}
                    <div className="px-3 py-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-cyan-600" />
                          <span>{language === 'bg' ? 'Език' : 'Language'}</span>
                        </span>
                        <span className="text-[10px] font-extrabold text-cyan-700 bg-cyan-50 px-1.5 py-0.5 rounded">
                          {language.toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/70">
                        <button
                          type="button"
                          onClick={() => setLanguage('bg')}
                          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            language === 'bg'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <span className="text-xs">🇧🇬</span>
                          <span>Български</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setLanguage('en')}
                          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            language === 'en'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <span className="text-xs">🇬🇧</span>
                          <span>English</span>
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{language === 'bg' ? 'Изход' : 'Log Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex btn-primary-modern text-xs py-1.5 px-4 shadow-sm"
                >
                  {t('nav.register')}
                </Link>
                {/* Guest Profile Menu Button */}
                <div className="relative">
                  <button
                    type="button"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setShowUserMenu(!showUserMenu);
                      setShowNotifs(false);
                    }}
                    title={language === 'bg' ? 'Профил и език' : 'Profile & Language'}
                    aria-label="Profile Menu"
                  >
                    <UserIcon className="w-4 h-4 text-slate-600" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-3xl shadow-2xl p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-3 py-2 border-b border-slate-100 mb-2 bg-slate-50/70 rounded-2xl">
                        <div className="font-bold text-slate-800 text-xs">{language === 'bg' ? 'Добре дошли в Eventor' : 'Welcome to Eventor'}</div>
                        <div className="text-slate-400 text-[11px]">{language === 'bg' ? 'Влезте или направете регистрация' : 'Sign in or register an account'}</div>
                      </div>

                      <div className="space-y-1 mb-2">
                        <Link
                          to="/login"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                        >
                          <UserIcon className="w-4 h-4 text-cyan-600" />
                          <span>{t('nav.login')}</span>
                        </Link>
                        <Link
                          to="/register"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4 text-cyan-600" />
                          <span>{t('nav.register')}</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 my-1.5"></div>

                      {/* Language Selector */}
                      <div className="px-3 py-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                          <span className="flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-cyan-600" />
                            <span>{language === 'bg' ? 'Език' : 'Language'}</span>
                          </span>
                          <span className="text-[10px] font-extrabold text-cyan-700 bg-cyan-50 px-1.5 py-0.5 rounded">
                            {language.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/70">
                          <button
                            type="button"
                            onClick={() => setLanguage('bg')}
                            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              language === 'bg'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            <span className="text-xs">🇧🇬</span>
                            <span>Български</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLanguage('en')}
                            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              language === 'en'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            <span className="text-xs">🇬🇧</span>
                            <span>English</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              className={`xl:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                showMobileNav
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              onClick={() => setShowMobileNav(!showMobileNav)}
              aria-label="Toggle Navigation"
            >
              {showMobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer Backdrop & Sheet */}
        {showMobileNav && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 top-[57px] sm:top-[65px] bg-slate-950/40 backdrop-blur-xs z-30 xl:hidden animate-in fade-in duration-200"
              onClick={() => setShowMobileNav(false)}
              aria-hidden="true"
            />

            {/* Drawer Sheet */}
            <div className="fixed inset-x-0 top-[57px] sm:top-[65px] max-h-[calc(100vh-57px)] sm:max-h-[calc(100vh-65px)] overflow-y-auto bg-white border-b border-slate-200 shadow-2xl z-40 p-4 sm:p-6 xl:hidden animate-in slide-in-from-top-2 duration-200">
              <div className="flex flex-col gap-4 max-w-lg mx-auto">
                {/* 1. User Identity or Guest Quick Auth Bar */}
                {currentUser ? (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-50 to-cyan-50/40 border border-slate-200/80">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'}
                          alt={currentUser.name}
                          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate">{currentUser.name}</div>
                          <div className="text-slate-500 text-xs truncate">{currentUser.email}</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 bg-cyan-600 text-white">
                        {currentUser.role === 'ADMIN' ? 'Admin' : currentUser.role === 'BUSINESS_OWNER' ? 'Pro' : 'Host'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                      <Link
                        to="/profile"
                        onClick={() => setShowMobileNav(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-xs border border-slate-200/60"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                        <span className="truncate">{t('nav.profile')}</span>
                      </Link>
                      <Link
                        to="/my-events"
                        onClick={() => setShowMobileNav(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-xs border border-slate-200/60"
                      >
                        <Calendar className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                        <span className="truncate">{language === 'bg' ? 'Събития' : 'Events'}</span>
                      </Link>
                      <Link
                        to="/requests"
                        onClick={() => setShowMobileNav(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-xs border border-slate-200/60"
                      >
                        <Send className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                        <span className="truncate">{language === 'bg' ? 'Запитвания' : 'Requests'}</span>
                      </Link>
                      {(currentUser.role === 'BUSINESS_OWNER' || currentUser.role === 'ADMIN' || currentUser.role === 'BUSINESS') && (
                        <Link
                          to="/business/dashboard"
                          onClick={() => setShowMobileNav(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold shadow-xs border border-emerald-200/70"
                        >
                          <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{language === 'bg' ? 'Бизнес' : 'Business'}</span>
                        </Link>
                      )}
                      {currentUser.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          onClick={() => setShowMobileNav(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold shadow-xs border border-rose-200/70 col-span-2"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span className="truncate">{language === 'bg' ? 'Административен панел' : 'Admin Control Panel'}</span>
                        </Link>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <Link
                      to="/login"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white text-slate-800 border border-slate-200 text-xs font-bold shadow-xs hover:bg-slate-50 transition-colors"
                    >
                      <UserIcon className="w-4 h-4 text-cyan-600" />
                      <span>{t('nav.login')}</span>
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setShowMobileNav(false)}
                      className="btn-primary-modern flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('nav.register')}</span>
                    </Link>
                  </div>
                )}

                {/* 2. Services & Categories Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {language === 'bg' ? 'Услуги и Изпълнители' : 'Services & Categories'}
                    </span>
                    <Link
                      to="/businesses"
                      onClick={() => setShowMobileNav(false)}
                      className="text-xs font-bold text-cyan-600 hover:underline"
                    >
                      {language === 'bg' ? 'Всички →' : 'View All →'}
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {categories.slice(0, 6).map((cat) => {
                      const catName = language === 'bg' ? (cat.nameBg || cat.name) : (cat.nameEn || cat.name);
                      const IconComp = getCategoryIconComponent(cat.slug);
                      return (
                        <Link
                          key={cat.id}
                          to={`/category/${cat.slug || cat.id}`}
                          onClick={() => setShowMobileNav(false)}
                          className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-cyan-50/70 border border-slate-100 text-slate-700 text-xs font-semibold transition-all group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-white shadow-2xs text-cyan-600 flex items-center justify-center shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                            <IconComp className="w-3.5 h-3.5" />
                          </div>
                          <span className="truncate">{catName}</span>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Popular cities quick chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 pl-1">
                      {language === 'bg' ? 'Градове:' : 'Cities:'}
                    </span>
                    {[
                      { name: language === 'bg' ? 'София' : 'Sofia', param: 'Sofia' },
                      { name: language === 'bg' ? 'Пловдив' : 'Plovdiv', param: 'Plovdiv' },
                      { name: language === 'bg' ? 'Варна' : 'Varna', param: 'Varna' },
                      { name: language === 'bg' ? 'Бургас' : 'Burgas', param: 'Burgas' },
                    ].map((city) => (
                      <Link
                        key={city.param}
                        to={`/businesses?city=${encodeURIComponent(city.param)}`}
                        onClick={() => setShowMobileNav(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-cyan-50 text-[11px] font-bold text-slate-700 hover:text-cyan-700 transition-colors shrink-0"
                      >
                        <MapPin className="w-3 h-3 text-cyan-600" />
                        <span>{city.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* 3. Planning & Tools Section */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="px-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'bg' ? 'Планиране на събития' : 'Event Planning'}
                  </div>

                  <div className="grid grid-cols-1 gap-1">
                    <Link
                      to="/tools"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 font-bold text-xs sm:text-sm text-slate-800 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Calculator className="w-4 h-4 text-cyan-600" />
                        <span>{language === 'bg' ? 'Инструменти & Бюджетен калкулатор' : 'Planning Tools & Budget Calculator'}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>

                    <Link
                      to="/how-it-works"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 font-bold text-xs sm:text-sm text-slate-800 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-cyan-600" />
                        <span>{language === 'bg' ? 'Как работи платформата' : 'How It Works'}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>

                    <Link
                      to="/faq"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 font-bold text-xs sm:text-sm text-slate-800 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <HelpCircle className="w-4 h-4 text-cyan-600" />
                        <span>{language === 'bg' ? 'Често задавани въпроси' : 'Frequently Asked Questions'}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  </div>
                </div>

                {/* 4. For Businesses Section */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="px-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'bg' ? 'За Изпълнители и Фирми' : 'For Business Providers'}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Link
                      to="/verified-partner"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/60 font-bold text-xs text-emerald-800 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'bg' ? 'Стани Проверен Партньор' : 'Become a Verified Partner'}</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-600" />
                    </Link>

                    <Link
                      to="/pricing"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-cyan-50/70 hover:bg-cyan-100/70 border border-cyan-200/60 font-bold text-xs text-cyan-800 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-cyan-600" />
                        <span>{language === 'bg' ? 'Абонаментни планове' : 'Membership Plans'}</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-600" />
                    </Link>
                  </div>
                </div>

                {/* 5. Bottom Actions & Language Switcher */}
                <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-slate-500">{language === 'bg' ? 'Език на интерфейса:' : 'Interface Language:'}</span>
                    <LanguageSwitcher variant="pill" />
                  </div>

                  <Link
                    to="/events/new"
                    onClick={() => setShowMobileNav(false)}
                    className="btn-primary-modern flex items-center justify-center gap-2 text-xs py-3 px-4 shadow-md w-full"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('nav.createEvent')}</span>
                  </Link>

                  {currentUser && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 p-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{language === 'bg' ? 'Изход от профила' : 'Log Out'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </nav>
    </header>
  );
};
