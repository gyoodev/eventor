import React from 'react';
import { NavLink } from 'react-router-dom';

export const AdminSidebar: React.FC = () => {
  const navItems = [
    { label: 'Overview', icon: 'bi-grid-1x2-fill', path: '/admin' },
    { label: 'User Directory', icon: 'bi-people-fill', path: '/admin/users' },
    { label: 'Businesses', icon: 'bi-building', path: '/admin/businesses' },
    { label: 'Verifications', icon: 'bi-patch-check-fill', path: '/admin/verifications' },
    { label: 'Active Events', icon: 'bi-calendar-event-fill', path: '/admin/events' },
    { label: 'Categories CMS', icon: 'bi-tags-fill', path: '/admin/categories' },
    { label: 'Promotions', icon: 'bi-megaphone-fill', path: '/admin/promotions' },
    { label: 'Subscriptions', icon: 'bi-credit-card-2-front-fill', path: '/admin/subscriptions' },
    { label: 'Email Templates', icon: 'bi-envelope-paper-fill', path: '/admin/emails' },
    { label: 'Audit Logs', icon: 'bi-shield-check', path: '/admin/audit' },
    { label: 'System Logs', icon: 'bi-terminal-fill', path: '/admin/logs' },
    { label: 'Platform Settings', icon: 'bi-gear-fill', path: '/admin/settings' },
  ];

  return (
    <div className="bg-white rounded-4 p-3 border border-light shadow-sm mb-4">
      <div className="p-3 mb-2 border-bottom">
        <span className="badge bg-danger rounded-pill px-3 py-1 fw-bold text-uppercase" style={{ fontSize: '0.65rem' }}>
          Admin Portal
        </span>
        <h6 className="fw-extrabold text-dark mt-2 mb-0">Platform Control</h6>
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
