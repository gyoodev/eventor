import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from './ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { storage } from '../../services/storageService';

export const Footer: React.FC = () => {
  const { t, language } = useTranslation();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const categories = storage.getCategories();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast(language === 'bg' ? 'Моля, въведете валиден имейл адрес.' : 'Please enter a valid email address.', 'warning');
      return;
    }
    setIsSubscribed(true);
    showToast(t('footer.newsletterSuccess'), 'success');
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-redesign position-relative mt-auto text-white overflow-hidden" style={{ backgroundColor: '#134576' }}>
      {/* 1. Multi-Layered SVG Wave Header Separator */}
      <div className="footer-waves-container position-relative w-100 overflow-hidden" style={{ lineHeight: 0, marginTop: '-1px' }}>
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-100 d-block"
          style={{ height: '70px', minWidth: '1000px' }}
          preserveAspectRatio="none"
        >
          {/* Layer 1: Soft Cyan Accent Wave */}
          <path
            d="M0,32L60,42.7C120,53,240,75,360,69.3C480,64,600,32,720,32C840,32,960,64,1080,69.3C1200,75,1320,53,1380,42.7L1440,32L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z"
            fill="#5CEADB"
            fillOpacity="0.35"
          />
          {/* Layer 2: Vivid Cerulean Wave */}
          <path
            d="M0,50L48,58.7C96,67,192,83,288,80C384,77,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,43L1440,32L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"
            fill="#0D8DB8"
            fillOpacity="0.65"
          />
          {/* Layer 3: Solid Navy Base Wave */}
          <path
            d="M0,70L60,74.7C120,79,240,89,360,85.3C480,82,600,64,720,64C840,64,960,82,1080,85.3C1200,89,1320,79,1380,74.7L1440,70L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z"
            fill="#134576"
          />
        </svg>
      </div>

      <div className="container position-relative pt-3 pb-5" style={{ zIndex: 3 }}>
        {/* 2. Interactive Pre-Footer Newsletter & Experience Card */}
        <div
          className="card border-0 rounded-4 shadow-lg p-4 p-md-5 mb-5"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(13, 141, 184, 0.18) 100%)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(92, 234, 219, 0.25)',
          }}
        >
          <div className="row align-items-center g-4">
            <div className="col-lg-6 col-12">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge rounded-pill bg-secondary text-dark fw-bold px-3 py-1">
                  {language === 'bg' ? 'НОВИНИ & ТЕНДЕНЦИИ' : 'NEWSLETTER & INSPIRATION'}
                </span>
                <span className="badge rounded-pill bg-light bg-opacity-20 text-white px-2.5 py-1 small">
                  2026 / 2027
                </span>
              </div>
              <h3 className="fw-extrabold text-white mb-2" style={{ letterSpacing: '-0.02em' }}>
                {t('footer.newsletterTitle')}
              </h3>
              <p className="text-white mb-0 small" style={{ maxWidth: 520, lineHeight: 1.65, opacity: 0.95 }}>
                {t('footer.newsletterDesc')}
              </p>
            </div>

            <div className="col-lg-6 col-12">
              {isSubscribed ? (
                <div className="p-3 bg-white bg-opacity-15 rounded-4 border border-secondary border-opacity-50 text-white d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-secondary text-dark fw-bold flex-shrink-0"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className="bi bi-check-lg fs-4"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold text-white mb-0">
                      {language === 'bg' ? 'Благодарим ви за абонамента!' : 'Subscription Confirmed!'}
                    </h6>
                    <span className="small text-white-75">
                      {t('footer.newsletterSuccess')}
                    </span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="d-flex flex-column flex-sm-row gap-2">
                  <div className="position-relative flex-grow-1">
                    <i className="bi bi-envelope text-white-50 position-absolute top-50 start-0 translate-middle-y ms-3"></i>
                    <input
                      type="email"
                      className="form-control rounded-pill ps-5 pe-3 py-3 border-0 shadow-sm text-dark"
                      placeholder={t('footer.newsletterPlaceholder')}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={{ background: '#FFFFFD' }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-secondary-custom rounded-pill px-4 py-3 fw-bold shadow-md d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <span>{t('footer.newsletterButton')}</span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 3. Main Footer Columns */}
        <div className="row g-4 mb-5">
          {/* Column 1: Brand & Identity */}
          <div className="col-lg-4 col-md-6 col-12">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="brand-logo-badge"
                style={{ width: 42, height: 42 }}
              >
                <i className="bi bi-stars fs-4"></i>
              </div>
              <span className="fw-extrabold fs-3 tracking-tight text-white">
                Event<span className="text-gradient">or</span>
              </span>
            </div>

            <p className="text-white-75 small mb-4" style={{ lineHeight: 1.7, maxWidth: 360 }}>
              {t('footer.about')}
            </p>

            {/* Live Operational Status Capsule */}
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill bg-white bg-opacity-10 border border-white border-opacity-15 mb-4">
              <span className="rounded-circle bg-success d-inline-block" style={{ width: 8, height: 8 }}></span>
              <span className="small text-white fw-semibold" style={{ fontSize: '0.78rem' }}>
                {t('footer.operationalStatus')}
              </span>
            </div>

            {/* Social Media Links with Interactive Hover */}
            <div className="d-flex gap-2">
              {[
                { icon: 'bi-instagram', href: 'https://instagram.com', title: 'Instagram' },
                { icon: 'bi-facebook', href: 'https://facebook.com', title: 'Facebook' },
                { icon: 'bi-linkedin', href: 'https://linkedin.com', title: 'LinkedIn' },
                { icon: 'bi-youtube', href: 'https://youtube.com', title: 'YouTube' },
              ].map((s) => (
                <a
                  key={s.icon}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center p-0 transition-all hover-scale"
                  style={{
                    width: 38,
                    height: 38,
                    background: 'rgba(255, 255, 255, 0.08)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                  }}
                  title={s.title}
                >
                  <i className={`bi ${s.icon} fs-6 text-white`}></i>
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Event Categories */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="footer-column-title">
              {t('footer.categoriesTitle')}
            </h6>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/category/${c.slug}`}
                    className="text-white-75 text-decoration-none hover-cyan transition-all d-inline-flex align-items-center gap-1.5"
                  >
                    <i className="bi bi-chevron-right fs-8 opacity-50"></i>
                    <span>{language === 'bg' ? (c.nameBg || c.name) : (c.nameEn || c.name)}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/businesses"
                  className="badge bg-secondary text-dark text-decoration-none fw-bold px-2.5 py-1 rounded-pill"
                >
                  {language === 'bg' ? 'Всички категории →' : 'All Categories →'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Popular Cities / Locations */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="footer-column-title">
              {t('footer.locationsTitle')}
            </h6>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
              {[
                { name: language === 'bg' ? 'София' : 'Sofia', param: 'Sofia' },
                { name: language === 'bg' ? 'Пловдив' : 'Plovdiv', param: 'Plovdiv' },
                { name: language === 'bg' ? 'Варна' : 'Varna', param: 'Varna' },
                { name: language === 'bg' ? 'Бургас' : 'Burgas', param: 'Burgas' },
                { name: language === 'bg' ? 'Русе' : 'Ruse', param: 'Ruse' },
                { name: language === 'bg' ? 'Стара Загора' : 'Stara Zagora', param: 'Stara Zagora' },
                { name: language === 'bg' ? 'Велико Търново' : 'Veliko Tarnovo', param: 'Veliko Tarnovo' },
                { name: language === 'bg' ? 'Банско & Боровец' : 'Bansko & Borovets', param: 'Bansko' },
              ].map((loc) => (
                <li key={loc.param}>
                  <Link
                    to={`/businesses?city=${encodeURIComponent(loc.param)}`}
                    className="text-white-75 text-decoration-none hover-cyan transition-all d-inline-flex align-items-center gap-1.5"
                  >
                    <i className="bi bi-geo-alt-fill text-secondary fs-8 opacity-75"></i>
                    <span>{loc.name}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/businesses"
                  className="text-cyan text-decoration-none hover-cyan transition-all d-inline-flex align-items-center gap-1.5 fw-semibold"
                  style={{ fontSize: '0.8rem' }}
                >
                  <i className="bi bi-pin-map-fill fs-8"></i>
                  <span>{language === 'bg' ? 'Всички 28 области →' : 'All 28 Provinces →'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: For Planners */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="footer-column-title">
              {t('footer.forPlannersTitle')}
            </h6>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
              <li>
                <Link to="/tools" className="text-white-75 text-decoration-none hover-cyan transition-all fw-semibold">
                  <i className="bi bi-calculator me-1 text-secondary"></i>
                  {language === 'bg' ? 'Инструменти & Бюджети' : 'Planning Tools & Budgets'}
                </Link>
              </li>
              <li>
                <Link to="/events/new" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {t('nav.createEvent')}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {t('nav.howItWorks')}
                </Link>
              </li>
              <li>
                <Link to="/businesses" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {t('nav.findPros')}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {language === 'bg' ? 'Често задавани въпроси' : 'Planning FAQs'}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {t('nav.profile')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: For Providers */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="footer-column-title">
              {t('footer.forProvidersTitle')}
            </h6>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
              <li>
                <Link to="/verified-partner" className="text-white-75 text-decoration-none hover-cyan transition-all fw-semibold">
                  <i className="bi bi-shield-check me-1 text-secondary"></i>
                  {language === 'bg' ? 'Стани Верифициран Партньор' : 'Become Verified Partner'}
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {language === 'bg' ? 'Абонаментни планове' : 'Membership Plans'}
                </Link>
              </li>
              <li>
                <Link to="/business/leads" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {t('nav.newLeads')}
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {language === 'bg' ? 'Проверка & Верификация' : 'Get Verified'}
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {language === 'bg' ? 'Реклама и промоции' : 'Promotions'}
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-white-75 text-decoration-none hover-cyan transition-all">
                  {language === 'bg' ? 'Бизнес вход' : 'Provider Portal'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 4. Trust and Security Guarantees Bar */}
        <div
          className="p-3.5 rounded-4 mb-4"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="row align-items-center g-3 text-center text-lg-start">
            {/* 1. Secure Payment Methods */}
            <div className="col-12 col-md-6 col-lg-3 d-flex align-items-center justify-content-center justify-content-lg-start gap-2.5">
              <i className="bi bi-shield-lock-fill text-cyan fs-4 flex-shrink-0"></i>
              <div>
                <div className="fw-bold text-white small">
                  {language === 'bg' ? 'Сигурни методи за плащане' : 'Secure Payment Methods'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>
                  {language === 'bg' ? 'Високо ниво на системна защита' : 'High-grade system encryption'}
                </div>
              </div>
            </div>

            {/* 2. Privacy & Confidentiality */}
            <div className="col-12 col-md-6 col-lg-3 d-flex align-items-center justify-content-center justify-content-lg-start gap-2.5">
              <i className="bi bi-lock-fill text-info fs-4 flex-shrink-0"></i>
              <div>
                <div className="fw-bold text-white small">
                  {language === 'bg' ? 'Поверителност и конфиденциалност' : 'Privacy & Confidentiality'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>
                  {language === 'bg' ? 'Между бизнеса и клиента' : 'Between businesses and clients'}
                </div>
              </div>
            </div>

            {/* 3. 100% Verified Providers */}
            <div className="col-12 col-md-6 col-lg-3 d-flex align-items-center justify-content-center justify-content-lg-start gap-2.5">
              <i className="bi bi-patch-check-fill text-warning fs-4 flex-shrink-0"></i>
              <div>
                <div className="fw-bold text-white small">
                  {language === 'bg' ? '100% Проверени изпълнители' : '100% Verified Providers'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>
                  {language === 'bg' ? 'Ръчно одобрени фирмени профили' : 'Manually approved vendor profiles'}
                </div>
              </div>
            </div>

            {/* 4. Language Switcher */}
            <div className="col-12 col-md-6 col-lg-3 d-flex align-items-center justify-content-center justify-content-lg-end gap-2">
              <span className="small fw-medium" style={{ color: '#E2E8F0' }}>{language === 'bg' ? 'Избор на език:' : 'Language:'}</span>
              <LanguageSwitcher variant="light" />
            </div>
          </div>
        </div>

        {/* 5. Bottom Copyright & GKDEV Credit Bar */}
        <div className="pt-3 border-top border-white border-opacity-25 d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 small" style={{ color: '#E2E8F0' }}>
          <div>
            © {currentYear} <strong className="text-white">Eventor Technologies</strong>. {t('footer.rightsReserved')}
          </div>

          {/* DEVELOPED BY GKDEV LINK WITH PROMINENT DESIGN */}
          <div className="d-flex align-items-center gap-2">
            <span style={{ color: '#CBD5E1' }}>{language === 'bg' ? 'Разработено от' : 'Developed by'}</span>
            <a
              href="https://www.gkdev.org"
              target="_blank"
              rel="noopener noreferrer"
              className="badge rounded-pill px-3 py-1.5 fw-bold text-decoration-none shadow-sm transition-all hover-scale"
              style={{
                background: 'linear-gradient(135deg, #0D8DB8 0%, #5CEADB 100%)',
                color: '#134576',
                border: '1px solid rgba(255, 255, 255, 0.5)',
                letterSpacing: '0.05em',
              }}
              title="Visit GKDEV - High-Performance Web Development"
            >
              GKDEV <i className="bi bi-box-arrow-up-right ms-1" style={{ fontSize: '0.7rem' }}></i>
            </a>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Link to="/about" className="text-decoration-none hover-cyan" style={{ color: '#F1F5F9' }}>
              {language === 'bg' ? 'За нас' : 'About'}
            </Link>
            <span style={{ color: '#94A3B8' }}>·</span>
            <Link to="/faq" className="text-decoration-none hover-cyan" style={{ color: '#F1F5F9' }}>
              {t('footer.termsOfService')}
            </Link>
            <span style={{ color: '#94A3B8' }}>·</span>
            <Link to="/faq" className="text-decoration-none hover-cyan" style={{ color: '#F1F5F9' }}>
              {t('footer.privacyPolicy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
