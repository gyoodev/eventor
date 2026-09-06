import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../common/ToastContext';

interface BusinessProtectedRouteProps {
  children: React.ReactNode;
}

export const BusinessProtectedRoute: React.FC<BusinessProtectedRouteProps> = ({ children }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();
  const navigate = useNavigate();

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
    return <>{children}</>;
  }

  const handleUpgradeToBusiness = () => {
    if (!currentUser) {
      navigate('/login?redirect=/business/dashboard');
      return;
    }
    const updatedUser: User = {
      ...currentUser,
      role: 'BUSINESS',
    };
    storage.updateUser(updatedUser);
    showToast(
      isBg
        ? 'Честито! Вашият профил беше успешно превключен на Бизнес партньор.'
        : 'Congratulations! Your account role is now Business Partner.',
      'success'
    );
  };

  return (
    <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8 col-12">
            <div className="card border-0 rounded-4 shadow-lg bg-white p-4 p-md-5 text-center">
              <div
                className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex align-items-center justify-content-center mb-3 mx-auto shadow-sm"
                style={{ width: 72, height: 72 }}
              >
                <i className="bi bi-briefcase-fill fs-2"></i>
              </div>

              <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-1 fw-bold text-uppercase mx-auto mb-2" style={{ fontSize: '0.72rem' }}>
                {isBg ? 'Защитен Бизнес Панел' : 'Vendor Portal Access Gate'}
              </span>

              <h2 className="fw-extrabold text-dark mb-2">
                {isBg ? 'Достъпът е ограничен' : 'Business Account Required'}
              </h2>

              <p className="text-muted small mb-4" style={{ lineHeight: 1.6 }}>
                {isBg
                  ? 'Бизнес порталът и инструментът за клиентски запитвания (Leads) са достъпни ексклузивно за регистрирани изпълнители с роля BUSINESS или администратори на платформата.'
                  : 'The Business Vendor Portal and Live Customer Leads CRM are restricted to verified vendors with the BUSINESS role and platform administrators.'}
              </p>

              {currentUser ? (
                <div className="p-3 rounded-3 bg-light border border-light mb-4 text-start">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80'}
                      alt={currentUser.name}
                      className="rounded-circle object-fit-cover"
                      style={{ width: 32, height: 32 }}
                    />
                    <div>
                      <div className="fw-bold text-dark small">{currentUser.name}</div>
                      <div className="text-muted small" style={{ fontSize: '0.75rem' }}>
                        {isBg ? 'Текуща роля:' : 'Current Role:'} <span className="badge bg-secondary">{currentUser.role}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="d-flex flex-column gap-2">
                {currentUser ? (
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill py-2.5 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                    onClick={handleUpgradeToBusiness}
                  >
                    <i className="bi bi-patch-check-fill"></i>
                    <span>{isBg ? 'Активирай Безплатен Бизнес Профил' : 'Activate Free Business Role'}</span>
                  </button>
                ) : (
                  <Link
                    to="/login?redirect=/business/dashboard"
                    className="btn btn-primary rounded-pill py-2.5 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                  >
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>{isBg ? 'Вход за Бизнес Изпълнители' : 'Log In as Business Vendor'}</span>
                  </Link>
                )}

                <Link
                  to="/verified-partner"
                  className="btn btn-outline-success rounded-pill py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2"
                >
                  <i className="bi bi-shield-check"></i>
                  <span>{isBg ? 'Научи повече & Стани Верифициран Партньор' : 'Become a Verified Partner'}</span>
                </Link>

                <Link
                  to="/"
                  className="btn btn-link text-muted small text-decoration-none mt-2"
                >
                  ← {isBg ? 'Обратно към началната страница' : 'Back to Home'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
