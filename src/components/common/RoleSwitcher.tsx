import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { Role } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const RoleSwitcher: React.FC = () => {
  const { t, language } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const currentUser = storage.getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSwitch = (role: 'ADMIN' | 'CUSTOMER' | 'BUSINESS_OWNER', targetRoute?: string) => {
    storage.switchRole(role);
    setIsOpen(false);
    if (targetRoute) {
      navigate(targetRoute);
    } else if (role === 'ADMIN' && !location.pathname.startsWith('/admin')) {
      navigate('/admin');
    } else if (role === 'BUSINESS_OWNER' && !location.pathname.startsWith('/business')) {
      navigate('/business/dashboard');
    } else if (role === 'CUSTOMER' && (location.pathname.startsWith('/admin') || location.pathname.startsWith('/business'))) {
      navigate('/dashboard');
    }
  };

  const getRoleLabel = () => {
    switch (currentUser.role) {
      case 'ADMIN':
        return { label: t('nav.roleAdmin'), icon: 'bi-shield-shaded', color: '#EF4444' };
      case 'BUSINESS_OWNER':
        return { label: t('nav.roleBusiness'), icon: 'bi-briefcase-fill', color: '#0D8DB8' };
      default:
        return { label: t('nav.roleCustomer'), icon: 'bi-person-heart', color: '#5CEADB' };
    }
  };

  const currentRole = getRoleLabel();

  return (
    <div className="demo-switcher-bar">
      <div className="d-flex align-items-center gap-2">
        <span className="badge bg-secondary text-dark text-uppercase px-2 py-1 fw-bold" style={{ fontSize: '0.65rem', letterSpacing: '0.05em' }}>
          DEMO MODE
        </span>
        <button
          className="btn btn-sm text-white d-flex align-items-center gap-2 p-1 px-2 rounded-pill"
          style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span
            className="rounded-circle p-1 d-inline-flex"
            style={{ backgroundColor: currentRole.color, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}
          >
            <i className={`bi ${currentRole.icon} text-white`} style={{ fontSize: '0.75rem' }}></i>
          </span>
          <span className="fw-semibold text-white" style={{ fontSize: '0.85rem' }}>
            {currentRole.label}: {currentUser.name.split(' ')[0]}
          </span>
          <i className={`bi bi-chevron-${isOpen ? 'down' : 'up'} text-white-50 ms-1`} style={{ fontSize: '0.75rem' }}></i>
        </button>
      </div>

      {isOpen && (
        <div
          className="position-absolute bottom-100 end-0 mb-2 p-2 bg-dark border border-secondary rounded-4 shadow-lg"
          style={{ minWidth: 260, zIndex: 1100, backgroundColor: '#134576' }}
        >
          <div className="px-2 py-1 text-white-50 small fw-bold text-uppercase border-bottom border-secondary mb-2" style={{ fontSize: '0.7rem' }}>
            {language === 'bg' ? 'Смяна на демо профил' : 'Switch Active Persona'}
          </div>
          <button
            className={`btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3 text-white mb-1 ${
              currentUser.role === 'CUSTOMER' ? 'bg-primary' : 'btn-outline-dark'
            }`}
            onClick={() => handleSwitch('CUSTOMER', '/dashboard')}
          >
            <i className="bi bi-person-heart text-white fs-5"></i>
            <div>
              <div className="fw-bold" style={{ fontSize: '0.85rem' }}>{language === 'bg' ? 'Клиент (Мария Петрова)' : 'Customer (Maria Petrova)'}</div>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>{language === 'bg' ? 'Организира сватба София 2027' : 'Planning Sofia Wedding 2027'}</div>
            </div>
          </button>

          <button
            className={`btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3 text-white mb-1 ${
              currentUser.role === 'BUSINESS_OWNER' ? 'bg-primary' : 'btn-outline-dark'
            }`}
            onClick={() => handleSwitch('BUSINESS_OWNER', '/business/dashboard')}
          >
            <i className="bi bi-camera-fill text-white fs-5"></i>
            <div>
              <div className="fw-bold" style={{ fontSize: '0.85rem' }}>{language === 'bg' ? 'Бизнес (Elegant Moments)' : 'Business (Elegant Moments)'}</div>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>{language === 'bg' ? 'Топ сватбен фотограф' : 'Top Verified Photographer'}</div>
            </div>
          </button>

          <button
            className={`btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3 text-white ${
              currentUser.role === 'ADMIN' ? 'bg-danger' : 'btn-outline-dark'
            }`}
            onClick={() => handleSwitch('ADMIN', '/admin')}
          >
            <i className="bi bi-shield-lock-fill text-white fs-5"></i>
            <div>
              <div className="fw-bold" style={{ fontSize: '0.85rem' }}>{language === 'bg' ? 'Платформен Администратор' : 'Platform Admin'}</div>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>admin@eventor.demo</div>
            </div>
          </button>

          <div className="border-top border-secondary mt-2 pt-2 px-1">
            <button
              className="btn btn-sm btn-link text-white-50 p-0 text-decoration-none w-100 text-center"
              style={{ fontSize: '0.75rem' }}
              onClick={() => {
                storage.resetToDefaults();
                setIsOpen(false);
              }}
            >
              <i className="bi bi-arrow-counterclockwise me-1"></i> Reset Demo State
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
