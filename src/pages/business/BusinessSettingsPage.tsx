import React, { useState } from 'react';
import { storage } from '../../services/storageService';
import { Business, VerificationApplication } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessSettingsPage: React.FC = () => {
  const { language } = useTranslation();
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0];
  const verifications = storage.getVerifications();
  const currentVerif = verifications.find((v) => v.businessId === currentBiz.id);

  const { showToast } = useToast();

  const [name, setName] = useState(currentBiz.name);
  const [tagline, setTagline] = useState(currentBiz.tagline);
  const [description, setDescription] = useState(currentBiz.description);
  const [city, setCity] = useState(currentBiz.city);
  const [radius, setRadius] = useState(currentBiz.serviceRadiusKm);
  const [startingPrice, setStartingPrice] = useState(currentBiz.startingPrice);

  // Verification Form
  const [companyName, setCompanyName] = useState('Momentum Arts Ltd');
  const [regNumber, setRegNumber] = useState('BG204891823');
  const [phone, setPhone] = useState('+359 89 987 6543');
  const [email, setEmail] = useState('contact@elegantmoments.bg');
  const [website, setWebsite] = useState('https://elegantmoments.bg');

  const isBg = language === 'bg';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    storage.updateBusiness({
      ...currentBiz,
      name,
      tagline,
      description,
      city,
      serviceRadiusKm: radius,
      startingPrice,
    });
    showToast(isBg ? 'Бизнес профилът е обновен успешно!' : 'Business profile updated!', 'success');
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      isBg
        ? 'Документите за верификация са изпратени за преглед от администратор!'
        : 'Verification documentation submitted for admin review!',
      'success'
    );
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-extrabold text-dark fs-2 mb-1">
            {isBg ? 'Бизнес профил и верификация' : 'Business Profile & Verification'}
          </h1>
          <p className="text-muted small mb-0">
            {isBg
              ? 'Управлявайте фирмените данни, видимостта в каталога и статуса на верификация.'
              : 'Manage organization credentials, listing visibility, and trust status.'}
          </p>
        </div>

        <div className="row g-4">
          {/* Left: Profile Editor */}
          <div className="col-lg-7 col-12">
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <h5 className="fw-bold text-dark mb-3">
                {isBg ? 'Данни за представяне в каталога' : 'Directory Listing Details'}
              </h5>

              <form onSubmit={handleSaveProfile}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Търговско име / Бранд' : 'Business Brand Name'}
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Слоган / Кратко мото' : 'Tagline / Slogan'}
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Основен град' : 'Primary City'}
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Радиус (км)' : 'Radius (km)'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Начална цена (€)' : 'From Price (€)'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(Number(e.target.value))}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Пълно описание на дейността' : 'Comprehensive Description'}
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="pt-3 border-top mt-4 text-end">
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                    {isBg ? 'Запази промените' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Verification & Subscription */}
          <div className="col-lg-5 col-12 d-flex flex-column gap-4">
            {/* Verification Status Card */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">
                  {isBg ? 'Фирмена верификация' : 'Business Verification'}
                </h5>
                {currentBiz.verified ? (
                  <span className="badge bg-success rounded-pill px-3 py-1.5 fw-bold">
                    <i className="bi bi-patch-check-fill me-1"></i> {isBg ? 'ВЕРИФИЦИРАН' : 'VERIFIED'}
                  </span>
                ) : (
                  <span className="badge bg-warning text-dark rounded-pill px-3 py-1.5 fw-bold">
                    {isBg ? 'ОЧАКВА ПРЕГЛЕД' : 'PENDING REVIEW'}
                  </span>
                )}
              </div>

              <p className="text-secondary small mb-3">
                {isBg
                  ? 'Верифицираните фирми получават до 3 пъти повече клиентски запитвания и бадж за доверие в каталога.'
                  : 'Verified businesses receive 3x more customer inquiries and a permanent verified trust badge on all searches.'}
              </p>

              <form onSubmit={handleSubmitVerification}>
                <div className="mb-2">
                  <label className="form-label small fw-semibold text-muted">
                    {isBg ? 'Наименование на фирмата' : 'Legal Entity Name'}
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label small fw-semibold text-muted">
                    {isBg ? 'ЕИК / Булстат номер' : 'Trade Registry Number (EIK / UIC)'}
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">
                      {isBg ? 'Официален телефон' : 'Official Phone'}
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">
                      {isBg ? 'Уебсайт' : 'Website'}
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-outline-success w-100 rounded-pill py-2 small fw-bold">
                  <i className="bi bi-upload me-1"></i> {isBg ? 'Изпрати за верификация' : 'Update Verification Documents'}
                </button>
              </form>
            </div>

            {/* Current Plan Card */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">
                {isBg ? 'Абонаментен план' : 'Membership Plan'}
              </span>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="fw-bold text-dark mb-0">
                  {currentBiz.subscriptionTier} {isBg ? 'План' : 'Plan'}
                </h5>
                <span className="fs-5 fw-extrabold text-primary">€69 / {isBg ? 'мес' : 'mo'}</span>
              </div>
              <p className="text-muted small mb-3">
                {isBg
                  ? 'Включва топ позициониране в търсачката, промотиране на началната страница и неограничен брой оферти.'
                  : 'Includes top search ranking, homepage promotion, and unlimited request quotes.'}
              </p>
              <button
                className="btn btn-outline-primary w-100 rounded-pill py-2 small fw-bold"
                onClick={() => showToast(isBg ? 'Абонаментът е активен! Следващо подновяване: 01.10.2026 г.' : 'Subscription active! Renewal scheduled for 01 Oct 2026', 'info')}
              >
                {isBg ? 'Управление на абонамента' : 'Manage Subscription'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
