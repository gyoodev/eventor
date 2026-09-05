import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User, NotificationItem } from '../../types';
import { CATEGORIES, BUSINESSES } from '../../services/mockData';
import { useTranslation } from '../../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

type OpenGroup = 'explore' | 'planning' | 'business' | null;

export const Navbar: React.FC = () => {
  const { t, language } = useTranslation();
  const [currentUser, setCurrentUser] = useState<User>(storage.getCurrentUser());
  const [notifications, setNotifications] = useState<NotificationItem[]>(storage.getNotifications());
  const [openGroup, setOpenGroup] = useState<OpenGroup>(null);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTopBar, setShowTopBar] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const navCenterRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to storage changes
  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setNotifications(storage.getNotifications());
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

  // Global Ctrl+K / Cmd+K Spotlight Search Shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowSpotlight((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowSpotlight(false);
        setOpenGroup(null);
        setShowNotifs(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus input when spotlight opens
  useEffect(() => {
    if (showSpotlight) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [showSpotlight]);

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
    storage.switchRole('CUSTOMER');
    setShowUserMenu(false);
    navigate('/');
  };

  const handleRoleSwitch = (role: 'CUSTOMER' | 'BUSINESS_OWNER' | 'ADMIN') => {
    storage.switchRole(role);
    setShowUserMenu(false);
    if (role === 'CUSTOMER') navigate('/dashboard');
    else if (role === 'BUSINESS_OWNER') navigate('/business/dashboard');
    else navigate('/admin');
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

  // Filter categories and businesses for Spotlight
  const filteredCategories = CATEGORIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBusinesses = BUSINESSES.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.categoryName && b.categoryName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      b.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <header className="header-wrapper">
      {/* 1. Sleek Top Announcement & Security Bar */}
      {showTopBar && (
        <div className="top-bar-announcement d-none d-md-block">
          <div className="container d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <span className="d-flex align-items-center gap-1.5 text-white">
                <i className="bi bi-patch-check-fill text-warning"></i>
                <span className="fw-semibold">{t('nav.topAnnouncement')}</span>
              </span>
            </div>

            <div className="d-flex align-items-center gap-3">
              <span className="d-flex align-items-center gap-1 text-white-50">
                <i className="bi bi-shield-lock-fill text-success"></i>
                <span>PayPal Escrow 100% Protection</span>
              </span>

              {/* Active Role Indicator */}
              <div className="dropdown">
                <button
                  className="btn btn-link p-0 text-white text-decoration-none dropdown-toggle stat-badge"
                  style={{ fontSize: '0.72rem' }}
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-badge me-1"></i>
                  {currentUser.role === 'CUSTOMER'
                    ? t('nav.roleCustomer')
                    : currentUser.role === 'BUSINESS_OWNER'
                    ? t('nav.roleBusiness')
                    : t('nav.roleAdmin')}
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 p-1 small mt-1">
                  <li>
                    <button className="dropdown-item py-1.5 rounded-2" onClick={() => handleRoleSwitch('CUSTOMER')}>
                      <i className="bi bi-person me-2 text-primary"></i> {language === 'bg' ? 'Клиент (Мария)' : 'Customer (Maria)'}
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item py-1.5 rounded-2" onClick={() => handleRoleSwitch('BUSINESS_OWNER')}>
                      <i className="bi bi-briefcase me-2 text-success"></i> {language === 'bg' ? 'Бизнес (Elegant Moments)' : 'Business (Elegant Moments)'}
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item py-1.5 rounded-2" onClick={() => handleRoleSwitch('ADMIN')}>
                      <i className="bi bi-shield-check me-2 text-danger"></i> {language === 'bg' ? 'Платформен Администратор' : 'Platform Admin'}
                    </button>
                  </li>
                </ul>
              </div>

              <button
                className="btn btn-link p-0 text-white-50 hover-white text-decoration-none"
                onClick={() => setShowTopBar(false)}
                title="Dismiss"
              >
                <i className="bi bi-x"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Totally Redesigned Glassmorphic Main Navbar */}
      <nav className={`navbar navbar-expand-lg navbar-glass ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="container">
          {/* Brand Logo with Multi-Stop Gradient Icon */}
          <Link to="/" className="navbar-brand d-flex align-items-center gap-2.5 text-decoration-none me-3">
            <div className="brand-logo-badge">
              <i className="bi bi-stars fs-5"></i>
            </div>
            <div className="d-flex flex-column">
              <div className="d-flex align-items-center gap-1.5">
                <span className="fw-extrabold fs-4 tracking-tight text-dark" style={{ letterSpacing: '-0.03em' }}>
                  Event<span className="text-gradient">or</span>
                </span>
                <span
                  className="badge rounded-pill fw-bold"
                  style={{
                    fontSize: '0.62rem',
                    background: 'linear-gradient(135deg, rgba(13, 141, 184, 0.15), rgba(92, 234, 219, 0.25))',
                    color: '#0D8DB8',
                    border: '1px solid rgba(13, 141, 184, 0.3)',
                  }}
                >
                  PRO
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop Search Trigger (Spotlight) */}
          <div
            className="nav-search-trigger d-none d-xl-flex me-3"
            onClick={() => setShowSpotlight(true)}
            role="button"
            tabIndex={0}
            title={t('nav.searchPlaceholder')}
          >
            <i className="bi bi-search text-muted"></i>
            <span className="flex-grow-1 text-truncate">{t('nav.searchPlaceholder')}</span>
            <span className="kbd-badge">Ctrl K</span>
          </div>

          {/* Centered Logical Navigation Groups */}
          <div className="collapse navbar-collapse d-none d-lg-flex" id="navbarNav" ref={navCenterRef}>
            <ul className="navbar-nav me-auto align-items-center gap-1">
              {/* GROUP 1: EXPLORE & CATEGORIES (Mega Menu) */}
              <li className="nav-item position-relative">
                <button
                  type="button"
                  className={`nav-link-pill border-0 bg-transparent ${openGroup === 'explore' ? 'active' : ''}`}
                  onClick={() => toggleGroup('explore')}
                >
                  <i className="bi bi-compass me-1.5 text-primary"></i>
                  <span>{t('nav.exploreGroup')}</span>
                  <i className={`bi bi-chevron-${openGroup === 'explore' ? 'up' : 'down'} ms-1 text-muted`} style={{ fontSize: '0.7rem' }}></i>
                </button>

                {openGroup === 'explore' && (
                  <div className="mega-menu-panel" style={{ width: '640px' }}>
                    <div className="row g-4">
                      {/* Left: Top Service Categories */}
                      <div className="col-7 border-end border-light pe-3">
                        <div className="d-flex justify-content-between align-items-center mb-2 px-1">
                          <span className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
                            {t('nav.allCategories')}
                          </span>
                          <Link
                            to="/businesses"
                            className="small text-primary text-decoration-none fw-semibold"
                            onClick={() => setOpenGroup(null)}
                          >
                            {language === 'bg' ? 'Всички (8)' : 'View All (8)'} →
                          </Link>
                        </div>
                        <div className="d-flex flex-column gap-1">
                          {CATEGORIES.slice(0, 5).map((cat) => (
                            <Link
                              key={cat.id}
                              to={`/category/${cat.slug}`}
                              className="category-flyout-item"
                              onClick={() => setOpenGroup(null)}
                            >
                              <div
                                className="cat-icon-tile shadow-xs"
                                style={{
                                  background: cat.name.includes('Phot')
                                    ? '#E0F4FB'
                                    : cat.name.includes('DJ')
                                    ? '#E6FDFB'
                                    : cat.name.includes('Ven')
                                    ? '#FEF3C7'
                                    : cat.name.includes('Cat')
                                    ? '#D1FAE5'
                                    : '#F1F5F9',
                                  color: cat.name.includes('Phot')
                                    ? '#0D8DB8'
                                    : cat.name.includes('DJ')
                                    ? '#134576'
                                    : cat.name.includes('Ven')
                                    ? '#D97706'
                                    : cat.name.includes('Cat')
                                    ? '#059669'
                                    : '#475569',
                                }}
                              >
                                <i className={`bi ${cat.icon}`}></i>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.86rem' }}>
                                  {cat.name}
                                </div>
                                <div className="text-muted small text-truncate" style={{ fontSize: '0.73rem' }}>
                                  {cat.description}
                                </div>
                              </div>
                              <i className="bi bi-chevron-right text-muted opacity-50 small"></i>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Right: Popular Cities & RFQ Card */}
                      <div className="col-5 d-flex flex-column justify-content-between ps-2">
                        <div>
                          <span className="text-uppercase fw-bold text-muted d-block mb-2 px-1" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
                            {t('nav.popularCities')}
                          </span>
                          <div className="d-flex flex-column gap-1 mb-3">
                            {[
                              { name: language === 'bg' ? 'София' : 'Sofia', param: 'Sofia', count: '640+' },
                              { name: language === 'bg' ? 'Пловдив' : 'Plovdiv', param: 'Plovdiv', count: '380+' },
                              { name: language === 'bg' ? 'Варна' : 'Varna', param: 'Varna', count: '310+' },
                              { name: language === 'bg' ? 'Бургас' : 'Burgas', param: 'Burgas', count: '220+' },
                            ].map((city) => (
                              <Link
                                key={city.param}
                                to={`/businesses?city=${encodeURIComponent(city.param)}`}
                                className="d-flex align-items-center justify-content-between p-1.5 px-2 rounded-2 text-decoration-none text-dark hover-primary small"
                                onClick={() => setOpenGroup(null)}
                              >
                                <span className="d-flex align-items-center gap-1.5">
                                  <i className="bi bi-geo-alt-fill text-secondary fs-8"></i>
                                  <span className="fw-semibold">{city.name}</span>
                                </span>
                                <span className="badge bg-light text-muted" style={{ fontSize: '0.68rem' }}>{city.count}</span>
                              </Link>
                            ))}
                          </div>
                        </div>

                        {/* Instant RFQ mini banner */}
                        <div
                          className="rounded-3 p-3 text-white position-relative overflow-hidden"
                          style={{
                            background: 'linear-gradient(135deg, #134576 0%, #0D8DB8 100%)',
                          }}
                        >
                          <span className="badge bg-warning text-dark fw-bold mb-1" style={{ fontSize: '0.65rem' }}>
                            {language === 'bg' ? 'БЪРЗО ЗАПИТВАНЕ' : 'INSTANT RFQ'}
                          </span>
                          <h6 className="fw-bold text-white mb-1" style={{ fontSize: '0.85rem' }}>
                            {language === 'bg' ? 'Организирате събитие?' : 'Planning an Event?'}
                          </h6>
                          <p className="text-white-75 mb-2" style={{ fontSize: '0.72rem', lineHeight: 1.3 }}>
                            {language === 'bg' ? 'Публикувайте запитване и сравнете топ оферти.' : 'Post your needs and compare verified quotes.'}
                          </p>
                          <Link
                            to="/events/new"
                            className="btn btn-sm btn-light w-100 rounded-pill fw-bold text-primary shadow-xs"
                            onClick={() => setOpenGroup(null)}
                            style={{ fontSize: '0.76rem' }}
                          >
                            + {t('nav.createEvent')}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>

              {/* GROUP 2: PLANNING & HOST TOOLS (Dropdown) */}
              <li className="nav-item position-relative">
                <button
                  type="button"
                  className={`nav-link-pill border-0 bg-transparent ${openGroup === 'planning' ? 'active' : ''}`}
                  onClick={() => toggleGroup('planning')}
                >
                  <i className="bi bi-calendar-heart me-1.5 text-secondary"></i>
                  <span>{t('nav.planningGroup')}</span>
                  <i className={`bi bi-chevron-${openGroup === 'planning' ? 'up' : 'down'} ms-1 text-muted`} style={{ fontSize: '0.7rem' }}></i>
                </button>

                {openGroup === 'planning' && (
                  <div className="nav-dropdown-card">
                    <div className="d-flex flex-column gap-1">
                      <Link
                        to="/events/new"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-primary bg-opacity-10 text-primary">
                          <i className="bi bi-plus-circle-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{t('nav.createEvent')}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Интуитивен асистент за организиране' : 'Step-by-step event wizard'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/how-it-works"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-info bg-opacity-10 text-info">
                          <i className="bi bi-lightbulb-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{t('nav.howItWorks')}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? '3 лесни стъпки към успешно събитие' : '3 simple steps to celebration'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/faq"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-success bg-opacity-10 text-success">
                          <i className="bi bi-calculator-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{t('nav.planningTools')}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Калкулатор за бюджет и график' : 'Budget tracker & timeline guide'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/faq"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-warning bg-opacity-10 text-warning">
                          <i className="bi bi-question-circle-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{t('nav.faqTitle')}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Отговори на чести въпроси' : 'Frequently asked questions'}
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}
              </li>

              {/* GROUP 3: FOR BUSINESSES (Dropdown) */}
              <li className="nav-item position-relative">
                <button
                  type="button"
                  className={`nav-link-pill border-0 bg-transparent ${openGroup === 'business' ? 'active' : ''}`}
                  onClick={() => toggleGroup('business')}
                >
                  <i className="bi bi-briefcase me-1.5 text-success"></i>
                  <span>{t('nav.businessGroup')}</span>
                  <span className="badge bg-success bg-opacity-10 text-success rounded-pill ms-1 px-1.5" style={{ fontSize: '0.65rem' }}>
                    PRO
                  </span>
                  <i className={`bi bi-chevron-${openGroup === 'business' ? 'up' : 'down'} ms-1 text-muted`} style={{ fontSize: '0.7rem' }}></i>
                </button>

                {openGroup === 'business' && (
                  <div className="nav-dropdown-card">
                    <div className="d-flex flex-column gap-1">
                      <Link
                        to="/pricing"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-success bg-opacity-10 text-success">
                          <i className="bi bi-star-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{t('nav.pricingPlans')}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Безплатни и Pro абонаменти' : 'Free & Premium membership'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/business/leads"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-primary bg-opacity-10 text-primary">
                          <i className="bi bi-lightning-charge-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small d-flex align-items-center gap-1.5">
                            <span>{t('nav.newLeads')}</span>
                            <span className="badge bg-danger rounded-pill" style={{ fontSize: '0.65rem' }}>3 New</span>
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Квалифицирани клиентски запитвания' : 'Qualified event requests'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/pricing"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-info bg-opacity-10 text-info">
                          <i className="bi bi-patch-check-fill"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">
                            {language === 'bg' ? 'Стани верифициран партньор' : 'Get Verified Badge'}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Изградете доверие и получавайте повече' : 'Build trust & win high-value events'}
                          </div>
                        </div>
                      </Link>

                      <Link
                        to="/business/dashboard"
                        className="nav-group-item"
                        onClick={() => setOpenGroup(null)}
                      >
                        <div className="nav-group-icon bg-dark bg-opacity-10 text-dark">
                          <i className="bi bi-speedometer2"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">
                            {language === 'bg' ? 'Бизнес Табло' : 'Vendor Dashboard'}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {language === 'bg' ? 'Управление на оферти и резервации' : 'CRM, packages & analytics'}
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}
              </li>
            </ul>

            {/* Right Action Suite & Controls */}
            <div className="d-flex align-items-center gap-2">
              {/* LANGUAGE SELECTOR: ICON + BG OR EN TEXT */}
              <LanguageSwitcher variant="nav" />

              {/* Saved Favorites */}
              <Link
                to="/favorites"
                className="btn btn-light rounded-circle p-2 text-secondary position-relative hover-scale"
                title={t('nav.favorites')}
                style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <i className="bi bi-heart fs-6"></i>
              </Link>

              {/* Real-Time Messages Shortcut */}
              <Link
                to="/messages"
                className="btn btn-light rounded-circle p-2 text-secondary position-relative hover-scale"
                title={t('nav.messages')}
                style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <i className="bi bi-chat-dots fs-6"></i>
              </Link>

              {/* Notifications Bell */}
              <div className="position-relative">
                <button
                  className="btn btn-light rounded-circle p-2 text-secondary position-relative hover-scale"
                  style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    setShowNotifs(!showNotifs);
                    setShowUserMenu(false);
                  }}
                  title="Notifications"
                >
                  <i className="bi bi-bell fs-6"></i>
                  {unreadNotifs.length > 0 && <span className="pulse-ping"></span>}
                </button>

                {/* Notifications Flyout Drawer */}
                {showNotifs && (
                  <div
                    className="position-absolute end-0 mt-2 bg-white border border-light rounded-4 shadow-xl overflow-hidden"
                    style={{ width: 340, zIndex: 1070 }}
                  >
                    <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light">
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-bell-fill text-primary"></i>
                        <span className="fw-bold text-dark small">
                          {language === 'bg' ? 'Известия' : 'Notifications'}
                        </span>
                        {unreadNotifs.length > 0 && (
                          <span className="badge bg-primary rounded-pill px-2" style={{ fontSize: '0.7rem' }}>
                            {unreadNotifs.length}
                          </span>
                        )}
                      </div>
                      <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
                        {language === 'bg' ? 'В реално време' : 'Real-time'}
                      </span>
                    </div>

                    <div className="overflow-y-auto" style={{ maxHeight: '320px' }}>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-muted small">
                          {language === 'bg' ? 'Няма нови известия' : 'No notifications yet'}
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 border-bottom transition-all ${!n.read ? 'bg-primary bg-opacity-10' : 'hover-bg-light'}`}
                            onClick={() => handleNotifClick(n)}
                            style={{ cursor: 'pointer' }}
                          >
                            <div className="d-flex align-items-start gap-2.5">
                              <div
                                className="rounded-circle mt-0.5 d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{
                                  width: 32,
                                  height: 32,
                                  background: n.type === 'offer' ? '#E0F4FB' : n.type === 'booking' ? '#D1FAE5' : '#E6FDFB',
                                  color: n.type === 'offer' ? '#0D8DB8' : n.type === 'booking' ? '#10B981' : '#134576',
                                }}
                              >
                                <i
                                  className={`bi ${
                                    n.type === 'offer'
                                      ? 'bi-tag-fill'
                                      : n.type === 'booking'
                                      ? 'bi-calendar-check-fill'
                                      : 'bi-bell-fill'
                                  } fs-7`}
                                ></i>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <div className="fw-semibold text-dark small text-truncate">{n.title}</div>
                                <div className="text-muted small text-truncate" style={{ fontSize: '0.75rem' }}>
                                  {n.message}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Role Context Action CTA */}
              {currentUser.role === 'CUSTOMER' && (
                <Link
                  to="/events/new"
                  className="btn btn-primary btn-sm rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-xs"
                >
                  <i className="bi bi-plus-circle-fill"></i>
                  <span>{t('nav.createEvent')}</span>
                </Link>
              )}

              {currentUser.role === 'BUSINESS_OWNER' && (
                <Link
                  to="/business/leads"
                  className="btn btn-success btn-sm rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 text-white shadow-xs"
                >
                  <i className="bi bi-lightning-charge-fill"></i>
                  <span>{t('nav.newLeads')}</span>
                  <span className="badge bg-white text-success rounded-pill px-1.5" style={{ fontSize: '0.68rem' }}>
                    3
                  </span>
                </Link>
              )}

              {currentUser.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="btn btn-danger btn-sm rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 text-white shadow-xs"
                >
                  <i className="bi bi-shield-lock-fill"></i>
                  <span>{t('nav.adminPanel')}</span>
                </Link>
              )}

              {/* Modern User Profile Pill Dropdown */}
              <div className="position-relative ms-1">
                <div
                  className="nav-user-pill d-flex align-items-center gap-2"
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifs(false);
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'}
                    alt={currentUser.name}
                    className="rounded-circle object-fit-cover shadow-2xs"
                    style={{ width: 30, height: 30 }}
                  />
                  <span className="fw-bold text-dark small d-none d-xl-inline text-truncate" style={{ maxWidth: 85, fontSize: '0.82rem' }}>
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span
                    className={`badge rounded-pill ${
                      currentUser.role === 'ADMIN'
                        ? 'bg-danger bg-opacity-10 text-danger'
                        : currentUser.role === 'BUSINESS_OWNER'
                        ? 'bg-success bg-opacity-10 text-success'
                        : 'bg-primary bg-opacity-10 text-primary'
                    }`}
                    style={{ fontSize: '0.65rem' }}
                  >
                    {currentUser.role === 'ADMIN' ? 'Admin' : currentUser.role === 'BUSINESS_OWNER' ? 'Pro' : 'Client'}
                  </span>
                  <i className="bi bi-chevron-down text-muted" style={{ fontSize: '0.65rem' }}></i>
                </div>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div
                    className="position-absolute end-0 mt-2 p-2 bg-white border border-light rounded-4 shadow-xl"
                    style={{ width: 260, zIndex: 1070 }}
                  >
                    {/* User Identity Header */}
                    <div className="px-3 py-2.5 border-bottom mb-2 bg-light rounded-3">
                      <div className="fw-bold text-dark small text-truncate">{currentUser.name}</div>
                      <div className="text-muted small text-truncate" style={{ fontSize: '0.75rem' }}>
                        {currentUser.email}
                      </div>
                      <div className="d-flex align-items-center gap-1.5 mt-1">
                        <span className="badge bg-dark text-white rounded-pill" style={{ fontSize: '0.65rem' }}>
                          Role: {currentUser.role}
                        </span>
                      </div>
                    </div>

                    {/* Direct Profile Link */}
                    <Link
                      to="/profile"
                      className="dropdown-item py-2 px-3 rounded-3 small fw-semibold text-primary bg-primary bg-opacity-10 mb-2 d-flex align-items-center justify-content-between"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <span><i className="bi bi-person-gear me-2"></i> {t('nav.profile')}</span>
                      <i className="bi bi-arrow-right-short fs-5"></i>
                    </Link>

                    {/* Navigation Items by Role */}
                    {currentUser.role === 'CUSTOMER' && (
                      <>
                        <Link to="/dashboard" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-speedometer2 text-primary me-2"></i> {t('nav.dashboard')}
                        </Link>
                        <Link to="/requests" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-send text-primary me-2"></i> {t('nav.requests')}
                        </Link>
                        <Link to="/offers" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-tag text-primary me-2"></i> {t('nav.offers')}
                        </Link>
                        <Link to="/bookings" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-calendar2-check text-primary me-2"></i> {t('nav.bookings')}
                        </Link>
                        <Link to="/favorites" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-heart text-primary me-2"></i> {t('nav.favorites')}
                        </Link>
                      </>
                    )}

                    {currentUser.role === 'BUSINESS_OWNER' && (
                      <>
                        <Link to="/business/dashboard" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-speedometer2 text-success me-2"></i> {t('nav.dashboard')}
                        </Link>
                        <Link to="/business/leads" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-lightning-charge text-success me-2"></i> {t('nav.newLeads')}
                        </Link>
                        <Link to="/business/bookings" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-calendar2-check text-success me-2"></i> {t('nav.bookings')}
                        </Link>
                      </>
                    )}

                    {currentUser.role === 'ADMIN' && (
                      <>
                        <Link to="/admin" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-shield-check text-danger me-2"></i> {t('nav.adminPanel')}
                        </Link>
                        <Link to="/admin/users" className="dropdown-item py-2 px-3 rounded-3 small" onClick={() => setShowUserMenu(false)}>
                          <i className="bi bi-people text-danger me-2"></i> User Directory
                        </Link>
                      </>
                    )}

                    {/* Quick Switch Persona Pill inside Dropdown */}
                    <div className="border-top my-1.5 pt-1.5">
                      <span className="text-uppercase text-muted fw-bold px-3 py-1 d-block" style={{ fontSize: '0.65rem' }}>
                        {language === 'bg' ? 'Смяна на роля' : 'Switch Persona'}
                      </span>
                      <div className="d-flex gap-1 px-2">
                        <button
                          className={`btn btn-xs w-100 rounded-2 py-1 ${currentUser.role === 'CUSTOMER' ? 'btn-primary' : 'btn-light'}`}
                          style={{ fontSize: '0.7rem' }}
                          onClick={() => handleRoleSwitch('CUSTOMER')}
                        >
                          Client
                        </button>
                        <button
                          className={`btn btn-xs w-100 rounded-2 py-1 ${currentUser.role === 'BUSINESS_OWNER' ? 'btn-success text-white' : 'btn-light'}`}
                          style={{ fontSize: '0.7rem' }}
                          onClick={() => handleRoleSwitch('BUSINESS_OWNER')}
                        >
                          Business
                        </button>
                        <button
                          className={`btn btn-xs w-100 rounded-2 py-1 ${currentUser.role === 'ADMIN' ? 'btn-danger text-white' : 'btn-light'}`}
                          style={{ fontSize: '0.7rem' }}
                          onClick={() => handleRoleSwitch('ADMIN')}
                        >
                          Admin
                        </button>
                      </div>
                    </div>

                    <hr className="dropdown-divider my-1.5" />
                    <button
                      className="dropdown-item py-2 px-3 rounded-3 text-danger small"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i> {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Actions: Language Icon + BG/EN & Hamburger */}
          <div className="d-flex align-items-center gap-2 d-lg-none">
            <LanguageSwitcher variant="nav" />
            <button
              className="navbar-toggler border-0 shadow-none p-1"
              type="button"
              onClick={() => setShowMobileNav(!showMobileNav)}
              aria-label="Toggle navigation"
            >
              <i className={`bi ${showMobileNav ? 'bi-x-lg' : 'bi-list'} fs-2 text-dark`}></i>
            </button>
          </div>
        </div>

        {/* 3. Perfectly Grouped Mobile Drawer */}
        {showMobileNav && (
          <div className="d-lg-none bg-white border-top border-light px-3 py-3 shadow-lg">
            {/* Search Trigger */}
            <div
              className="nav-search-trigger w-100 mb-3"
              onClick={() => {
                setShowMobileNav(false);
                setShowSpotlight(true);
              }}
            >
              <i className="bi bi-search text-muted"></i>
              <span className="flex-grow-1">{t('nav.searchPlaceholder')}</span>
            </div>

            {/* Quick Profile / Auth Bar */}
            <Link
              to="/profile"
              className="d-flex align-items-center justify-content-between p-2.5 mb-3 bg-light rounded-3 text-decoration-none"
              onClick={() => setShowMobileNav(false)}
            >
              <div className="d-flex align-items-center gap-2">
                <img
                  src={currentUser.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'}
                  alt={currentUser.name}
                  className="rounded-circle object-fit-cover"
                  style={{ width: 36, height: 36 }}
                />
                <div>
                  <div className="fw-bold text-dark small">{currentUser.name}</div>
                  <span className="badge bg-primary bg-opacity-10 text-primary" style={{ fontSize: '0.65rem' }}>
                    {currentUser.role}
                  </span>
                </div>
              </div>
              <i className="bi bi-chevron-right text-muted"></i>
            </Link>

            {/* GROUP 1: EXPLORE */}
            <div className="mb-3">
              <span className="fw-bold text-uppercase text-muted small px-1 d-block mb-1.5" style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                {t('nav.exploreGroup')}
              </span>
              <div className="d-flex flex-column gap-1">
                <Link
                  to="/businesses"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-compass text-primary me-2"></i>
                  {t('nav.findPros')}
                </Link>
                <div className="row g-1 px-2 pt-1">
                  {CATEGORIES.slice(0, 4).map((c) => (
                    <div className="col-6" key={c.id}>
                      <Link
                        to={`/category/${c.slug}`}
                        className="p-1.5 rounded-2 bg-light d-flex align-items-center gap-1.5 text-decoration-none text-dark small"
                        onClick={() => setShowMobileNav(false)}
                      >
                        <i className={`bi ${c.icon} text-primary fs-7`}></i>
                        <span className="text-truncate" style={{ fontSize: '0.75rem' }}>{c.name}</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* GROUP 2: PLANNING */}
            <div className="mb-3 border-top pt-2">
              <span className="fw-bold text-uppercase text-muted small px-1 d-block mb-1.5" style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                {t('nav.planningGroup')}
              </span>
              <div className="d-flex flex-column gap-1">
                <Link
                  to="/events/new"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-plus-circle-fill text-primary me-2"></i>
                  {t('nav.createEvent')}
                </Link>
                <Link
                  to="/how-it-works"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-lightbulb-fill text-secondary me-2"></i>
                  {t('nav.howItWorks')}
                </Link>
                <Link
                  to="/faq"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-calculator-fill text-success me-2"></i>
                  {t('nav.planningTools')}
                </Link>
              </div>
            </div>

            {/* GROUP 3: FOR BUSINESSES */}
            <div className="mb-3 border-top pt-2">
              <span className="fw-bold text-uppercase text-muted small px-1 d-block mb-1.5" style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                {t('nav.businessGroup')}
              </span>
              <div className="d-flex flex-column gap-1">
                <Link
                  to="/pricing"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-star-fill text-success me-2"></i>
                  {t('nav.pricingPlans')}
                </Link>
                <Link
                  to="/business/leads"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-lightning-charge-fill text-warning me-2"></i>
                  {t('nav.newLeads')}
                </Link>
                <Link
                  to="/business/dashboard"
                  className="nav-link-pill py-2 px-3"
                  onClick={() => setShowMobileNav(false)}
                >
                  <i className="bi bi-speedometer2 text-dark me-2"></i>
                  {language === 'bg' ? 'Бизнес Табло' : 'Business Dashboard'}
                </Link>
              </div>
            </div>

            {/* Mobile Shortcuts */}
            <div className="d-flex gap-2 border-top pt-3">
              <Link
                to="/favorites"
                className="btn btn-light w-50 py-2 small fw-bold d-flex align-items-center justify-content-center gap-1.5"
                onClick={() => setShowMobileNav(false)}
              >
                <i className="bi bi-heart text-danger"></i>
                <span>{t('nav.favorites')}</span>
              </Link>
              <Link
                to="/messages"
                className="btn btn-light w-50 py-2 small fw-bold d-flex align-items-center justify-content-center gap-1.5"
                onClick={() => setShowMobileNav(false)}
              >
                <i className="bi bi-chat-dots text-primary"></i>
                <span>{t('nav.messages')}</span>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 4. Global Spotlight Search Modal (Ctrl+K) */}
      {showSpotlight && (
        <div className="spotlight-backdrop" onClick={() => setShowSpotlight(false)}>
          <div className="spotlight-modal" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-bottom d-flex align-items-center gap-3">
              <i className="bi bi-search text-primary fs-5"></i>
              <input
                ref={searchInputRef}
                type="text"
                className="form-control border-0 shadow-none fs-6 p-0 text-dark"
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                className="btn btn-sm btn-light rounded-pill px-2.5 py-1 text-muted"
                onClick={() => setShowSpotlight(false)}
              >
                ESC
              </button>
            </div>

            <div className="p-3" style={{ maxHeight: 380, overflowY: 'auto' }}>
              {searchQuery ? (
                <>
                  {/* Matching Categories */}
                  <div className="text-muted small fw-bold text-uppercase mb-2" style={{ fontSize: '0.68rem' }}>
                    {t('nav.allCategories')}
                  </div>
                  <div className="d-flex flex-column gap-1 mb-3">
                    {filteredCategories.slice(0, 3).map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        className="p-2 rounded-3 text-decoration-none text-dark hover-bg-light d-flex align-items-center justify-content-between"
                        onClick={() => setShowSpotlight(false)}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <i className={`bi ${cat.icon} text-primary fs-6`}></i>
                          <span className="fw-semibold small">{cat.name}</span>
                        </div>
                        <i className="bi bi-arrow-right-short text-muted"></i>
                      </Link>
                    ))}
                  </div>

                  {/* Matching Businesses */}
                  <div className="text-muted small fw-bold text-uppercase mb-2" style={{ fontSize: '0.68rem' }}>
                    {language === 'bg' ? 'Изпълнители & Зали' : 'Vendors & Venues'}
                  </div>
                  <div className="d-flex flex-column gap-1">
                    {filteredBusinesses.slice(0, 4).map((biz) => (
                      <Link
                        key={biz.id}
                        to={`/business/${biz.slug}`}
                        className="p-2 rounded-3 text-decoration-none text-dark hover-bg-light d-flex align-items-center justify-content-between"
                        onClick={() => setShowSpotlight(false)}
                      >
                        <div className="d-flex align-items-center gap-2.5">
                          <img
                            src={biz.coverImage || biz.logoImage}
                            alt={biz.name}
                            className="rounded-2 object-fit-cover"
                            style={{ width: 34, height: 34 }}
                          />
                          <div>
                            <div className="fw-semibold small">{biz.name}</div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              {biz.categoryName} · {biz.city}
                            </div>
                          </div>
                        </div>
                        <span className="badge bg-light text-dark border">
                          ★ {biz.rating}
                        </span>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <div>
                  <div className="text-muted small fw-bold text-uppercase mb-2" style={{ fontSize: '0.68rem' }}>
                    {language === 'bg' ? 'Популярни бързи търсения' : 'Trending Searches'}
                  </div>
                  <div className="d-flex flex-wrap gap-1.5 mb-3">
                    {[
                      { name: 'Sofia Wedding Photographers', link: '/businesses?category=photo-video&city=Sofia' },
                      { name: 'Plovdiv DJs & Sound', link: '/businesses?category=dj-music&city=Plovdiv' },
                      { name: 'Luxury Banquet Venues', link: '/businesses?category=venues' },
                      { name: 'Cocktail Catering', link: '/businesses?category=catering' },
                    ].map((item) => (
                      <Link
                        key={item.name}
                        to={item.link}
                        className="badge bg-light text-secondary text-decoration-none p-2 rounded-pill hover-primary border"
                        onClick={() => setShowSpotlight(false)}
                      >
                        <i className="bi bi-search me-1"></i> {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
