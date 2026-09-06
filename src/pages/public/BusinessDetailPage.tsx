import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { RatingStars } from '../../components/common/RatingStars';
import { VerifiedBadge } from '../../components/common/VerifiedBadge';
import { LightboxModal } from '../../components/common/LightboxModal';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { useToast } from '../../components/common/ToastContext';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem, PackageItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

const getCategoryDisplayName = (name: string, lang: string) => {
  if (lang !== 'bg') return name;
  const map: Record<string, string> = {
    Venues: 'Локации и зали',
    Photography: 'Фотография',
    Videography: 'Видеозаснемане',
    'DJs & Music': 'DJ и Музика',
    Catering: 'Кетъринг',
    'Decor & Flowers': 'Декорация и Цветя',
    'Event Planning': 'Организация и Агенции',
    'Hair & Makeup': 'Прическа и Грим',
    'Cakes & Desserts': 'Торти и Сладкарство',
    'Hosts & Animators': 'Водещи и Аниматори',
    'Lighting & Effects': 'Осветление и Ефекти',
    'Transport & Cars': 'Транспорт и Автомобили',
    Decoration: 'Декорация и Цветя',
  };
  return map[name] || name;
};

export const BusinessDetailPage: React.FC = () => {
  const { language } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const business = storage.getBusinessBySlug(slug || '') || storage.getBusinesses()[0];
  const reviews = storage.getReviews().filter((r) => r.businessId === business.id);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'packages' | 'portfolio' | 'reviews' | 'availability' | 'about' | 'faq'>('overview');
  const [portfolioCategory, setPortfolioCategory] = useState<string>('All');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxCaption, setLightboxCaption] = useState<string>('');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(() => storage.getFavorites().includes(business.id));
  const [selectedPackageForPayPal, setSelectedPackageForPayPal] = useState<PayPalCheckoutItem | null>(null);

  const handleBookPackageWithPayPal = (pkg: PackageItem) => {
    const calculatedDeposit = Math.round(pkg.price * 0.2);
    const calculatedFee = Math.round(pkg.price * 0.02);
    const item: PayPalCheckoutItem = {
      id: `pkg-${pkg.id}`,
      type: 'PACKAGE_DEPOSIT',
      name: `${pkg.name} — ${business.name}`,
      purchaseDescription: `20% Escrow Reservation Deposit: ${business.name} — "${pkg.name}" (${pkg.durationHours}h coverage). Features: ${pkg.features.join(', ')}. Remaining balance settled during event week.`,
      totalPrice: pkg.price,
      depositAmount: calculatedDeposit,
      platformFee: calculatedFee,
      businessName: business.name,
      businessLogo: business.logoImage,
      category: business.categoryName,
    };
    setSelectedPackageForPayPal(item);
  };

  const handlePackagePaymentSuccess = (result: PayPalSuccessResult) => {
    const currentUser = storage.getCurrentUser();
    const userEvents = storage.getEvents();
    const activeEvent = userEvents[0];

    if (selectedPackageForPayPal) {
      storage.createDirectBooking({
        eventId: activeEvent?.id || `event-${Date.now()}`,
        eventTitle: activeEvent?.title || `${business.categoryName} Booking`,
        customerId: currentUser?.id || 'customer-anonymous',
        customerName: currentUser?.name || 'Client',
        customerEmail: currentUser?.email || 'client@eventor.bg',
        businessId: business.id,
        businessName: business.name,
        businessLogo: business.logoImage,
        businessCategory: business.categoryName,
        totalAmount: selectedPackageForPayPal.totalPrice,
        depositAmount: result.depositAmount,
        platformFee: result.platformFee,
        eventDate: activeEvent?.date || new Date().toISOString().split('T')[0],
        serviceSummary: selectedPackageForPayPal.name,
        paymentMethod: 'PAYPAL',
        paypalTransactionId: result.captureId || result.transactionId,
        paypalOrderId: result.orderId,
        paypalCaptureId: result.captureId,
        purchaseDescription: result.purchaseDescription,
      });

      showToast(
        language === 'bg'
          ? `Пакетът е резервиран с PayPal! Капаро от €${result.depositAmount} е защитено в ескроу.`
          : `Package booked with PayPal! Deposit of €${result.depositAmount} secured in escrow.`,
        'success'
      );
    }
  };

  const handleToggleFav = () => {
    const next = storage.toggleFavorite(business.id);
    setIsFavorite(next);
    showToast(
      next
        ? language === 'bg' ? `Запазено ${business.name} в любими` : `Saved ${business.name} to favorites`
        : language === 'bg' ? 'Премахнат от любими' : 'Removed from favorites',
      next ? 'success' : 'info'
    );
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business.name,
        text: business.tagline,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast(language === 'bg' ? 'Връзката е копирана в клипборда!' : 'Profile link copied to clipboard!', 'info');
    }
  };

  const filteredPortfolio = portfolioCategory === 'All'
    ? business.portfolio
    : business.portfolio.filter((item) => item.category === portfolioCategory);

  return (
    <div className="pb-6 bg-light">
      {/* Lightbox Modal */}
      <LightboxModal
        isOpen={!!lightboxImage}
        imageUrl={lightboxImage || ''}
        caption={lightboxCaption}
        onClose={() => setLightboxImage(null)}
      />

      {/* Quote Request Modal */}
      <RequestQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        targetBusiness={business}
      />

      {/* PayPal Package Checkout Modal */}
      <PayPalCheckoutModal
        isOpen={!!selectedPackageForPayPal}
        onClose={() => setSelectedPackageForPayPal(null)}
        customItem={selectedPackageForPayPal}
        onSuccess={handlePackagePaymentSuccess}
      />

      {/* Profile Cover & Header */}
      <div className="bg-white border-bottom shadow-xs">
        <div className="container py-4">
          {/* Breadcrumb */}
          <div className="d-flex align-items-center gap-2 mb-3 small text-muted">
            <Link to="/businesses" className="text-decoration-none text-muted">
              {language === 'bg' ? 'Изпълнители' : 'Businesses'}
            </Link>
            <span>/</span>
            <Link to={`/category/${business.categoryId}`} className="text-decoration-none text-muted">
              {getCategoryDisplayName(business.categoryName, language)}
            </Link>
            <span>/</span>
            <span className="text-dark fw-semibold">{business.name}</span>
          </div>

          {/* Photo Gallery Banner */}
          <div className="row g-2 mb-4 rounded-4 overflow-hidden" style={{ maxHeight: '380px' }}>
            <div className="col-md-8 col-12">
              <img
                src={business.coverImage}
                alt={business.name}
                className="w-100 h-100 object-fit-cover cursor-pointer"
                style={{ minHeight: '280px', maxHeight: '380px' }}
                onClick={() => {
                  setLightboxImage(business.coverImage);
                  setLightboxCaption(business.name);
                }}
              />
            </div>
            <div className="col-md-4 d-none d-md-flex flex-column gap-2">
              {business.portfolio.slice(0, 2).map((item) => (
                <div key={item.id} className="overflow-hidden" style={{ height: '186px' }}>
                  <img
                    src={item.url}
                    alt={item.caption}
                    className="w-100 h-100 object-fit-cover cursor-pointer hover-scale"
                    onClick={() => {
                      setLightboxImage(item.url);
                      setLightboxCaption(item.caption);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Business Core Details Bar */}
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3 pt-2">
            <div className="d-flex align-items-center gap-3">
              <img
                src={business.logoImage}
                alt={business.name}
                className="rounded-circle border border-3 border-white shadow-sm object-fit-cover"
                style={{ width: 72, height: 72 }}
              />
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h2 className="fw-extrabold text-dark mb-0 fs-3">{business.name}</h2>
                  {business.verified && <VerifiedBadge />}
                </div>
                <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                  <span className="fw-semibold text-primary">{getCategoryDisplayName(business.categoryName, language)}</span>
                  <span>·</span>
                  <RatingStars rating={business.rating} reviewCount={business.reviewCount} />
                  <span>·</span>
                  <span><i className="bi bi-geo-alt-fill text-danger me-1"></i>{business.city}, {language === 'bg' ? 'България' : 'Bulgaria'}</span>
                  <span>·</span>
                  <span>~{business.responseTimeMin}{language === 'bg' ? ' мин отговор' : 'm response time'}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="d-flex align-items-center gap-2 w-100 w-lg-auto justify-content-end">
              <button
                className={`btn btn-light rounded-pill px-3 py-2 border ${isFavorite ? 'text-danger' : 'text-secondary'}`}
                onClick={handleToggleFav}
              >
                <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'} me-1.5`}></i>
                <span>
                  {isFavorite
                    ? language === 'bg' ? 'Запазено' : 'Saved'
                    : language === 'bg' ? 'Запази' : 'Save'}
                </span>
              </button>

              <button className="btn btn-light rounded-pill px-3 py-2 border text-secondary" onClick={handleShare}>
                <i className="bi bi-share me-1.5"></i>
                <span>{language === 'bg' ? 'Сподели' : 'Share'}</span>
              </button>

              <button
                className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm"
                onClick={() => setIsQuoteOpen(true)}
              >
                <i className="bi bi-send-fill me-1.5"></i>
                <span>{language === 'bg' ? 'Запитване за оферта' : 'Request Quote'}</span>
              </button>
            </div>
          </div>

          {/* Sticky Tab Navigation */}
          <ul className="nav nav-pills mt-4 border-top pt-3 gap-2">
            {[
              { key: 'overview', label: language === 'bg' ? 'Общ преглед' : 'Overview', icon: 'bi-grid' },
              { key: 'packages', label: language === 'bg' ? 'Пакети и цени' : 'Packages & Pricing', icon: 'bi-box-seam' },
              { key: 'portfolio', label: language === 'bg' ? 'Портфолио' : 'Portfolio Gallery', icon: 'bi-images' },
              { key: 'reviews', label: `${language === 'bg' ? 'Отзиви' : 'Reviews'} (${reviews.length})`, icon: 'bi-star' },
              { key: 'availability', label: language === 'bg' ? 'Свободни дати' : 'Availability', icon: 'bi-calendar3' },
              { key: 'about', label: language === 'bg' ? 'За изпълнителя' : 'About & Credentials', icon: 'bi-award' },
              { key: 'faq', label: language === 'bg' ? 'ЧЗВ' : 'FAQ', icon: 'bi-question-circle' },
            ].map((t) => (
              <li className="nav-item" key={t.key}>
                <button
                  className={`nav-link rounded-pill px-3.5 py-2 fw-semibold d-flex align-items-center gap-2 ${
                    activeTab === t.key ? 'active bg-primary text-white' : 'text-secondary hover-bg-light'
                  }`}
                  onClick={() => setActiveTab(t.key as any)}
                >
                  <i className={`bi ${t.icon}`}></i>
                  <span>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-8 col-12">
            {/* Tab: Overview */}
            {activeTab === 'overview' && (
              <div className="d-flex flex-column gap-4">
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <h4 className="fw-bold text-dark mb-3">
                    {language === 'bg' ? 'За услугата' : 'About the Service'}
                  </h4>
                  <p className="text-secondary leading-relaxed mb-4">{business.description}</p>

                  <h5 className="fw-bold text-dark mb-3">
                    {language === 'bg' ? 'Ключови специализации и услуги' : 'Key Specialties & Deliverables'}
                  </h5>
                  <div className="row g-2">
                    {business.services.map((srv, i) => (
                      <div className="col-md-6 col-12" key={i}>
                        <div className="p-2.5 rounded-3 bg-light d-flex align-items-center gap-2 text-dark small fw-semibold">
                          <i className="bi bi-check-circle-fill text-success fs-6"></i>
                          <span>{srv}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Popular Package Teaser */}
                {business.packages[0] && (
                  <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h4 className="fw-bold text-dark mb-0">
                        {language === 'bg' ? 'Препоръчан пакет' : 'Featured Package'}
                      </h4>
                      <span className="badge bg-primary rounded-pill px-3 py-1">
                        {language === 'bg' ? 'Най-изгоден' : 'Best Value'}
                      </span>
                    </div>
                    <div className="p-3 rounded-3 bg-light border">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h5 className="fw-bold text-dark mb-1">{business.packages[0].name}</h5>
                          <span className="text-muted small">
                            {business.packages[0].durationHours}{' '}
                            {language === 'bg' ? 'часа пълно обслужване' : 'hours full service'}
                          </span>
                        </div>
                        <span className="fs-3 fw-extrabold text-primary">€{business.packages[0].price}</span>
                      </div>
                      <p className="text-secondary small mb-3">{business.packages[0].description}</p>
                      <ul className="list-unstyled mb-3 small d-flex flex-column gap-1.5">
                        {business.packages[0].features.map((f, idx) => (
                          <li key={idx} className="d-flex align-items-center gap-2 text-secondary">
                            <i className="bi bi-check2 text-success fw-bold"></i>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        className="btn btn-primary rounded-pill px-4 py-2 fw-semibold"
                        onClick={() => setIsQuoteOpen(true)}
                      >
                        {language === 'bg' ? 'Заяви този пакет' : 'Request This Package'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Packages */}
            {activeTab === 'packages' && (
              <div className="d-flex flex-column gap-4">
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <h4 className="fw-bold text-dark mb-2">
                    {language === 'bg' ? 'Налични пакети и добавки' : 'Available Packages & Add-ons'}
                  </h4>
                  <p className="text-muted small mb-4">
                    {language === 'bg'
                      ? 'Изберете предварително конфигуриран пакет или заявете персонална оферта.'
                      : 'Choose a pre-configured package or request custom timing.'}
                  </p>

                  <div className="row g-4">
                    {business.packages.map((pkg) => (
                      <div className="col-12" key={pkg.id}>
                        <div className={`p-4 rounded-4 border ${pkg.isPopular ? 'border-primary bg-purple-light' : 'border-light bg-light'}`}>
                          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mb-3">
                            <div>
                              <div className="d-flex align-items-center gap-2">
                                <h5 className="fw-extrabold text-dark mb-0">{pkg.name}</h5>
                                {pkg.isPopular && (
                                  <span className="badge bg-primary text-white rounded-pill px-2.5 py-1">
                                    {language === 'bg' ? 'Най-популярен' : 'Most Popular'}
                                  </span>
                                )}
                              </div>
                              <span className="text-muted small">
                                {pkg.durationHours}{' '}
                                {language === 'bg' ? 'часа ангажираност' : 'Hours Dedicated Coverage'}
                              </span>
                            </div>
                            <div className="text-md-end">
                              <span className="fs-3 fw-extrabold text-primary">€{pkg.price}</span>
                            </div>
                          </div>

                          <p className="text-secondary small mb-3">{pkg.description}</p>

                          <div className="row g-2 mb-4">
                            {pkg.features.map((feat, idx) => (
                              <div className="col-md-6 col-12" key={idx}>
                                <div className="d-flex align-items-center gap-2 text-dark small">
                                  <i className="bi bi-check-circle-fill text-success fs-6"></i>
                                  <span>{feat}</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="d-flex flex-wrap gap-2">
                            <button
                              className="btn btn-outline-primary rounded-pill px-3.5 py-2 fw-bold d-flex align-items-center gap-1.5"
                              onClick={() => handleBookPackageWithPayPal(pkg)}
                            >
                              <i className="bi bi-shield-check text-success"></i>
                              <span>
                                {language === 'bg'
                                  ? `Резервирай с PayPal капаро (€${Math.round(pkg.price * 0.2)})`
                                  : `Book with PayPal Deposit (€${Math.round(pkg.price * 0.2)})`}
                              </span>
                            </button>
                            <button
                              className="btn btn-primary rounded-pill px-4 py-2 fw-bold"
                              onClick={() => setIsQuoteOpen(true)}
                            >
                              {language === 'bg' ? 'Запитване за друго време' : 'Request Custom Timing'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Portfolio */}
            {activeTab === 'portfolio' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
                  <div>
                    <h4 className="fw-bold text-dark mb-1">
                      {language === 'bg' ? 'Портфолио и скорошни проекти' : 'Portfolio & Recent Works'}
                    </h4>
                    <p className="text-muted small mb-0">
                      {language === 'bg' ? 'Кликнете върху изображение, за да го отворите в пълен размер.' : 'Click any image to view in full resolution.'}
                    </p>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="d-flex flex-wrap gap-1">
                    {[
                      { key: 'All', label: language === 'bg' ? 'Всички' : 'All' },
                      { key: 'Wedding', label: language === 'bg' ? 'Сватба' : 'Wedding' },
                      { key: 'Birthday', label: language === 'bg' ? 'Рожден ден' : 'Birthday' },
                      { key: 'Corporate', label: language === 'bg' ? 'Корпоративни' : 'Corporate' },
                      { key: 'Party', label: language === 'bg' ? 'Парти' : 'Party' },
                    ].map((cat) => (
                      <button
                        key={cat.key}
                        className={`btn btn-sm rounded-pill px-3 ${
                          portfolioCategory === cat.key ? 'btn-primary' : 'btn-light border text-muted'
                        }`}
                        onClick={() => setPortfolioCategory(cat.key)}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Masonry Grid */}
                <div className="portfolio-grid">
                  {filteredPortfolio.map((item) => (
                    <div
                      key={item.id}
                      className="portfolio-item shadow-xs"
                      onClick={() => {
                        setLightboxImage(item.url);
                        setLightboxCaption(item.caption);
                      }}
                    >
                      <img src={item.url} alt={item.caption} loading="lazy" />
                      <div className="portfolio-hover p-3 text-center">
                        <i className="bi bi-arrows-fullscreen fs-3 mb-1"></i>
                        <span className="small d-block fw-semibold">{item.caption}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Reviews */}
            {activeTab === 'reviews' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                  <div>
                    <h4 className="fw-bold text-dark mb-1">
                      {language === 'bg' ? 'Отзиви и клиентски оценки' : 'Client Feedback & Ratings'}
                    </h4>
                    <span className="text-muted small">
                      {language === 'bg'
                        ? `На базата на ${business.reviewCount} проверени резервации`
                        : `Based on ${business.reviewCount} verified bookings`}
                    </span>
                  </div>
                  <div className="text-end">
                    <span className="display-6 fw-extrabold text-dark">{business.rating.toFixed(1)}</span>
                    <RatingStars rating={business.rating} showNumber={false} />
                  </div>
                </div>

                {/* Reviews List */}
                <div className="d-flex flex-column gap-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-3 bg-light rounded-3 border">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={rev.customerAvatar}
                            alt={rev.customerName}
                            className="rounded-circle object-fit-cover"
                            style={{ width: 44, height: 44 }}
                          />
                          <div>
                            <span className="fw-bold text-dark d-block">{rev.customerName}</span>
                            <span className="text-muted small">{rev.eventTitle} · {rev.date}</span>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating.overall} size="sm" />
                      </div>

                      <p className="text-secondary small mb-3">{rev.comment}</p>

                      {rev.businessReply && (
                        <div className="p-3 rounded-3 bg-white border small ms-3">
                          <span className="fw-bold text-primary d-block mb-1">
                            {language === 'bg' ? 'Отговор от' : 'Response from'} {business.name} ({rev.businessReply.date}):
                          </span>
                          <p className="text-muted mb-0">{rev.businessReply.comment}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Availability */}
            {activeTab === 'availability' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <h4 className="fw-bold text-dark mb-2">
                  {language === 'bg' ? 'Календар на заетостта' : 'Calendar Availability'}
                </h4>
                <p className="text-muted small mb-4">
                  {language === 'bg'
                    ? 'Датите в червено са заети, а зелените са свободни.'
                    : 'Dates marked in red are fully booked. Green indicates open dates.'}
                </p>

                <div className="p-3 bg-light rounded-3 border">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="badge bg-success rounded-pill px-3 py-1">
                      {language === 'bg' ? 'Свободни дати за летния сезон 2026/2027' : 'Available for June 2027'}
                    </span>
                    <span className="text-muted small">
                      {language === 'bg' ? 'Уикендите през лятото се запълват бързо!' : 'Peak summer weekend dates fill up quickly!'}
                    </span>
                  </div>
                  <p className="small text-secondary mb-3">
                    {language === 'bg' ? 'Текущо блокирани дати:' : 'Currently blocked dates:'}{' '}
                    {business.blockedDates.join(', ') || (language === 'bg' ? 'Всички са свободни' : 'All open')}
                  </p>
                  <button
                    className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold"
                    onClick={() => setIsQuoteOpen(true)}
                  >
                    {language === 'bg' ? 'Провери моята конкретна дата' : 'Check My Specific Date'}
                  </button>
                </div>
              </div>
            )}

            {/* Tab: About */}
            {activeTab === 'about' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <h4 className="fw-bold text-dark mb-3">
                  {language === 'bg' ? `За ${business.name}` : `About ${business.name}`}
                </h4>
                <p className="text-secondary leading-relaxed mb-4">{business.about}</p>

                <h5 className="fw-bold text-dark mb-3">
                  {language === 'bg' ? 'Говорими езици' : 'Languages Spoken'}
                </h5>
                <div className="d-flex gap-2 mb-4">
                  {business.languages.map((l) => (
                    <span key={l} className="badge bg-light text-dark border px-3 py-1.5 rounded-pill">
                      {l}
                    </span>
                  ))}
                </div>

                <h5 className="fw-bold text-dark mb-3">
                  {language === 'bg' ? 'Обхват на обслужване' : 'Service Coverage Area'}
                </h5>
                <p className="text-secondary small">
                  {language === 'bg'
                    ? `Базиран в гр. ${business.city}, обслужва локации в радиус от ${business.serviceRadiusKm} км (София, Пловдив, Варна, Бургас и съседните региони).`
                    : `Based in ${business.city}, servicing venues within a ${business.serviceRadiusKm} km radius (Sofia, Plovdiv, Varna, Burgas, and surrounding regions).`}
                </p>
              </div>
            )}

            {/* Tab: FAQ */}
            {activeTab === 'faq' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <h4 className="fw-bold text-dark mb-4">
                  {language === 'bg' ? 'Често задавани въпроси' : 'Frequently Asked Questions'}
                </h4>
                <div className="accordion accordion-flush" id="bizFaqAccordion">
                  {business.faqs.map((faq, idx) => (
                    <div className="accordion-item" key={idx}>
                      <h2 className="accordion-header" id={`bfq-h-${idx}`}>
                        <button
                          className="accordion-button collapsed fw-bold text-dark"
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#bfq-c-${idx}`}
                        >
                          {faq.question}
                        </button>
                      </h2>
                      <div id={`bfq-c-${idx}`} className="accordion-collapse collapse" data-bs-parent="#bizFaqAccordion">
                        <div className="accordion-body text-secondary small">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Sidebar Contact & Fast Quote */}
          <div className="col-lg-4 col-12">
            <div className="position-sticky" style={{ top: '90px' }}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <div className="d-flex justify-content-between align-items-baseline mb-2">
                  <span className="text-muted small">
                    {language === 'bg' ? 'Цени от' : 'Starting from'}
                  </span>
                  <span className="fs-3 fw-extrabold text-primary">€{business.startingPrice}</span>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border">
                  <div className="d-flex align-items-center gap-2 text-dark small fw-semibold mb-1">
                    <i className="bi bi-lightning-charge-fill text-warning"></i>
                    <span>
                      {language === 'bg'
                        ? `Бърз отговор (~${business.responseTimeMin} мин)`
                        : `Fast Response (~${business.responseTimeMin} mins)`}
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-dark small fw-semibold">
                    <i className="bi bi-shield-check text-success"></i>
                    <span>
                      {language === 'bg'
                        ? 'PayPal ескроу защита на капарото'
                        : 'PayPal Escrow Deposit Protection'}
                    </span>
                  </div>
                </div>

                <button
                  className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm mb-2"
                  onClick={() => setIsQuoteOpen(true)}
                >
                  <i className="bi bi-send-fill me-1.5"></i>
                  <span>{language === 'bg' ? 'Запитване за персонална оферта' : 'Request Custom Quote'}</span>
                </button>

                <Link
                  to="/messages"
                  className="btn btn-outline-secondary w-100 rounded-pill py-2.5 fw-semibold"
                >
                  <i className="bi bi-chat-dots me-1.5"></i>
                  <span>{language === 'bg' ? 'Директно съобщение' : 'Direct Message'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
