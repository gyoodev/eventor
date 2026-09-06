import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { CategoryCard } from '../../components/marketplace/CategoryCard';
import { SearchBar } from '../../components/marketplace/SearchBar';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { useTranslation } from '../../i18n/LanguageContext';
import { Business, Category } from '../../types';

export const HomePage: React.FC = () => {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setBusinesses(storage.getBusinesses());
      setCategories(storage.getCategories());
    });
    return unsub;
  }, []);

  const featuredBusinesses = businesses.filter((b) => b.featured || b.rating >= 4.9);

  return (
    <div className="pb-5">
      {/* Event Wizard Modal */}
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />

      {/* Hero Section */}
      <section className="position-relative pt-5 pb-6 overflow-hidden" style={{ background: 'linear-gradient(180deg, #F8FAFC 0%, #EDE9FE 100%)' }}>
        <div className="container pt-3 pt-md-4">
          <div className="row align-items-center g-5">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="col-lg-6 col-12"
            >
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill bg-white shadow-xs border mb-4">
                <span className="badge bg-primary text-white rounded-pill px-2 py-0.5" style={{ fontSize: '0.7rem' }}>NEW</span>
                <span className="small fw-semibold text-dark">{t('home.heroBadge')}</span>
              </div>

              <h1 className="display-4 fw-extrabold text-dark tracking-tight mb-3" style={{ lineHeight: 1.15, letterSpacing: '-0.03em' }}>
                {t('home.heroTitlePart1')} <br />
                <span className="text-gradient">{t('home.heroTitlePart2')}</span>
              </h1>

              <p className="lead text-secondary mb-4" style={{ fontSize: '1.15rem', lineHeight: 1.6, maxWidth: 520 }}>
                {t('home.heroSubtitle')}
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <button
                  className="btn btn-primary rounded-pill px-4 py-3 fw-bold fs-6 shadow-md d-inline-flex align-items-center gap-2"
                  onClick={() => setIsWizardOpen(true)}
                >
                  <i className="bi bi-calendar-heart-fill"></i>
                  <span>{language === 'bg' ? 'Започни планиране' : 'Start Planning'}</span>
                </button>

                <Link
                  to="/pricing"
                  className="btn btn-white bg-white border border-light-subtle rounded-pill px-4 py-3 fw-bold fs-6 text-dark shadow-xs hover-primary d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-briefcase-fill text-primary"></i>
                  <span>{language === 'bg' ? 'За изпълнители' : "I'm a Business"}</span>
                </Link>
              </div>

              {/* Trust stats pill */}
              <div className="d-flex align-items-center gap-4 pt-2 text-secondary small">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-patch-check-fill text-success fs-5"></i>
                  <span>
                    <strong>{language === 'bg' ? '100% Проверени' : '100% Verified'}</strong>{' '}
                    {language === 'bg' ? 'изпълнители' : 'Vendors'}
                  </span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-star-fill text-warning fs-5"></i>
                  <span>
                    <strong>4.9/5</strong> {language === 'bg' ? 'Средна оценка' : 'Average Rating'}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Photo Composition Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="col-lg-6 col-12"
            >
              <div className="position-relative ps-lg-4">
                <div className="row g-3">
                  <div className="col-7">
                    <img
                      src="https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80"
                      alt="Wedding couple sunset"
                      className="img-fluid rounded-4 shadow-lg object-fit-cover w-100"
                      style={{ height: '340px' }}
                    />
                  </div>
                  <div className="col-5 d-flex flex-column gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80"
                      alt="DJ lighting setup"
                      className="img-fluid rounded-4 shadow-sm object-fit-cover w-100"
                      style={{ height: '160px' }}
                    />
                    <img
                      src="https://images.unsplash.com/photo-1555244162-803834f70033?w=500&auto=format&fit=crop&q=80"
                      alt="Gourmet catering banquet"
                      className="img-fluid rounded-4 shadow-sm object-fit-cover w-100"
                      style={{ height: '165px' }}
                    />
                  </div>
                </div>

                {/* Floating Rating Pill Badge */}
                <div
                  className="position-absolute bottom-0 start-0 translate-middle-y bg-white p-3 rounded-4 shadow-xl border d-flex align-items-center gap-3"
                  style={{ zIndex: 10, maxWidth: 260 }}
                >
                  <div className="rounded-circle p-2 bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center" style={{ width: 44, height: 44 }}>
                    <i className="bi bi-shield-check fs-4"></i>
                  </div>
                  <div>
                    <div className="fw-bold text-dark small">
                      {language === 'bg' ? 'Ескроу защита' : 'Escrow Protection'}
                    </div>
                    <div className="text-muted small" style={{ fontSize: '0.75rem' }}>
                      {language === 'bg' ? 'Капарото е защитено до събитието' : 'Deposit safe until event date'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Search Bar Box */}
          <div className="mt-5 pt-3">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-2 fw-semibold">
                {language === 'bg' ? 'Открийте всичко' : 'Explore Everything'}
              </span>
              <h2 className="fw-extrabold text-dark tracking-tight mb-1">
                {language === 'bg' ? 'Популярни категории' : 'Popular Categories'}
              </h2>
              <p className="text-muted small mb-0">
                {language === 'bg'
                  ? 'Разгледайте специализирани услуги за всяко тържество.'
                  : 'Browse specialized event services for any occasion.'}
              </p>
            </div>
            <Link to="/businesses" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold d-none d-sm-inline-flex">
              {language === 'bg' ? 'Виж всички категории →' : 'View All Categories →'}
            </Link>
          </div>

          <div className="row g-3">
            {categories.slice(0, 8).map((cat) => (
              <div className="col-xl-3 col-lg-3 col-md-4 col-sm-6 col-12" key={cat.id}>
                <CategoryCard category={cat} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="py-5 bg-white border-top border-bottom border-light">
        <div className="container py-3">
          <div className="text-center max-w-xl mx-auto mb-5">
            <span className="badge bg-secondary bg-opacity-10 text-dark rounded-pill px-3 py-1 mb-2 fw-semibold">
              {language === 'bg' ? 'Лесно & Прозрачно' : 'Simple & Transparent'}
            </span>
            <h2 className="fw-extrabold text-dark tracking-tight mb-2">{t('home.howItWorksTitle')}</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: 500 }}>
              {t('home.howItWorksSubtitle')}
            </p>
          </div>

          <div className="row g-4">
            {[
              {
                step: '01',
                title: t('home.step1Title'),
                desc: t('home.step1Desc'),
                icon: 'bi-calendar2-plus',
                color: '#0D8DB8',
              },
              {
                step: '02',
                title: t('home.step2Title'),
                desc: t('home.step2Desc'),
                icon: 'bi-search-heart',
                color: '#134576',
              },
              {
                step: '03',
                title: t('home.step3Title'),
                desc: t('home.step3Desc'),
                icon: 'bi-check-circle-fill',
                color: '#10B981',
              },
            ].map((s) => (
              <div className="col-lg-4 col-12" key={s.step}>
                <div className="card h-100 border-0 rounded-4 p-4 shadow-sm bg-light text-start position-relative overflow-hidden">
                  <span
                    className="position-absolute top-0 end-0 m-3 fw-extrabold text-muted opacity-25"
                    style={{ fontSize: '3.5rem', lineHeight: 1 }}
                  >
                    {s.step}
                  </span>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center mb-3"
                    style={{ width: 50, height: 50, backgroundColor: `${s.color}20`, color: s.color }}
                  >
                    <i className={`bi ${s.icon} fs-4`}></i>
                  </div>
                  <h5 className="fw-bold text-dark mb-2">{s.title}</h5>
                  <p className="text-secondary small mb-0" style={{ lineHeight: 1.6 }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span className="badge bg-warning bg-opacity-25 text-dark rounded-pill px-3 py-1 mb-2 fw-semibold">
                {language === 'bg' ? '★ Най-високо оценени в България' : '★ Top Rated in Bulgaria'}
              </span>
              <h2 className="fw-extrabold text-dark tracking-tight mb-1">
                {language === 'bg' ? 'Препоръчани професионалисти' : 'Featured Professionals'}
              </h2>
              <p className="text-muted small mb-0">
                {language === 'bg'
                  ? 'Проверени изпълнители с отлични отзиви от клиенти и доказан опит.'
                  : 'Verified businesses with outstanding customer reviews and track records.'}
              </p>
            </div>
            <Link to="/businesses" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold">
              {language === 'bg' ? 'Виж всички изпълнители →' : 'Explore All Providers →'}
            </Link>
          </div>

          {featuredBusinesses.length === 0 ? (
            <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 520 }}>
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
                style={{ width: 64, height: 64 }}
              >
                <i className="bi bi-briefcase fs-2"></i>
              </div>
              <h4 className="fw-extrabold text-dark mb-2">
                {language === 'bg' ? 'Няма добавени изпълнители' : 'No Listed Professionals Yet'}
              </h4>
              <p className="text-muted small mb-4">
                {language === 'bg'
                  ? 'Бъдете сред първите проверени фотографи, диджеи, локации и кетъринг агенции в платформата.'
                  : 'Be among the first verified photographers, DJs, venues, and caterers on the platform.'}
              </p>
              <Link to="/register" className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs">
                {language === 'bg' ? 'Регистрирай своя бизнес' : 'List your Business'}
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {featuredBusinesses.slice(0, 4).map((biz) => (
                <div className="col-xl-3 col-lg-4 col-md-6 col-12" key={biz.id}>
                  <BusinessCard business={biz} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Business Call to Action */}
      <section className="py-5">
        <div className="container">
          <div
            className="rounded-4 p-5 text-white position-relative overflow-hidden shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #134576 0%, #0D8DB8 100%)',
            }}
          >
            <div className="row align-items-center g-4 position-relative" style={{ zIndex: 2 }}>
              <div className="col-lg-8 col-12">
                <span className="badge bg-warning text-dark fw-bold rounded-pill px-3 py-1 mb-3">
                  {t('home.ctaBusinessBadge')}
                </span>
                <h2 className="display-6 fw-extrabold text-white mb-3">
                  {t('home.ctaBusinessTitle')}
                </h2>
                <p className="text-white-75 lead fs-6 mb-0" style={{ maxWidth: 600 }}>
                  {t('home.ctaBusinessDesc')}
                </p>
              </div>
              <div className="col-lg-4 col-12 text-lg-end">
                <Link
                  to="/pricing"
                  className="btn btn-white bg-white text-dark rounded-pill px-4 py-3 fw-bold shadow-md hover-primary me-2 mb-2"
                >
                  {t('home.ctaBusinessButton')}
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline-light rounded-pill px-4 py-3 fw-bold mb-2"
                >
                  {language === 'bg' ? 'Вход за фирми' : 'Business Login'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
