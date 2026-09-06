import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminSidebar: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const navItems = [
    { label: isBg ? 'Общ преглед' : 'Overview', icon: 'bi-grid-1x2-fill', path: '/admin' },
    { label: isBg ? 'Потребители' : 'User Directory', icon: 'bi-people-fill', path: '/admin/users' },
    { label: isBg ? 'Бизнес профили' : 'Businesses', icon: 'bi-building', path: '/admin/businesses' },
    { label: isBg ? 'Верификации' : 'Verifications', icon: 'bi-patch-check-fill', path: '/admin/verifications' },
    { label: isBg ? 'Активни събития' : 'Active Events', icon: 'bi-calendar-event-fill', path: '/admin/events' },
    { label: isBg ? 'Категории & Меню CMS' : 'Categories & Menu CMS', icon: 'bi-tags-fill', path: '/admin/categories' },
    { label: isBg ? 'Промоции & Реклами' : 'Promotions', icon: 'bi-megaphone-fill', path: '/admin/promotions' },
    { label: isBg ? 'Абонаментни планове' : 'Subscriptions', icon: 'bi-credit-card-2-front-fill', path: '/admin/subscriptions' },
    { label: isBg ? 'Имейл шаблони' : 'Email Templates', icon: 'bi-envelope-paper-fill', path: '/admin/emails' },
    { label: isBg ? 'Одитен журнал' : 'Audit Logs', icon: 'bi-shield-check', path: '/admin/audit' },
    { label: isBg ? 'Системни логове' : 'System Logs', icon: 'bi-terminal-fill', path: '/admin/logs' },
    { label: isBg ? 'Настройки' : 'Platform Settings', icon: 'bi-gear-fill', path: '/admin/settings' },
  ];

  return (
    <div className="bg-white rounded-4 p-3 border border-light shadow-sm mb-4">
      <div className="p-3 mb-2 border-bottom">
        <span className="badge bg-danger rounded-pill px-3 py-1 fw-bold text-uppercase" style={{ fontSize: '0.65rem' }}>
          {isBg ? 'Админ портал' : 'Admin Portal'}
        </span>
        <h6 className="fw-extrabold text-dark mt-2 mb-0">
          {isBg ? 'Управление на Eventor' : 'Platform Control'}
        </h6>
      </div>

      <nav className="nav flex-column gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center gap-2.5 px-3 py-2 rounded-3 text-decoration-none transition-all ${
                isActive
                  ? 'bg-danger text-white fw-bold shadow-xs'
                  : 'text-secondary hover-bg-light'
              }`
            }
          >
            <i className={`bi ${item.icon} fs-6`}></i>
            <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
