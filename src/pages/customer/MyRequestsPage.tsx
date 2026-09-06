import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { CustomerRequest, BusinessOffer, RequestStatus } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { CompareOffersModal } from '../../components/marketplace/CompareOffersModal';
import { CitySelect } from '../../components/common/CitySelect';
import { RatingStars } from '../../components/common/RatingStars';
import { VerifiedBadge } from '../../components/common/VerifiedBadge';

export const MyRequestsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const currentUser = storage.getCurrentUser();
  const [requests, setRequests] = useState<CustomerRequest[]>(() =>
    storage.getUserRequests(currentUser?.id, currentUser?.email)
  );
  const [allOffers, setAllOffers] = useState<BusinessOffer[]>(() => storage.getOffers());

  // Modals state
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [comparingOffers, setComparingOffers] = useState<BusinessOffer[] | null>(null);

  // Expanded offers view state (set of request IDs)
  const [expandedRequestIds, setExpandedRequestIds] = useState<Set<string>>(new Set(['req-photo-sofia']));

  // Filtering & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedCity, setSelectedCity] = useState<string>('');

  useEffect(() => {
    storage.fetchRequests();
    storage.fetchOffers();
    const unsub = storage.subscribe(() => {
      setRequests(storage.getUserRequests(currentUser?.id, currentUser?.email));
      setAllOffers(storage.getOffers());
    });
    return unsub;
  }, [currentUser?.id, currentUser?.email]);

  const toggleExpand = (reqId: string) => {
    setExpandedRequestIds((prev) => {
      const next = new Set(prev);
      if (next.has(reqId)) next.delete(reqId);
      else next.add(reqId);
      return next;
    });
  };

  const getOffersForRequest = (reqId: string) => {
    return allOffers.filter((o) => o.requestId === reqId);
  };

  const handleDeleteRequest = (reqId: string, title: string) => {
    if (window.confirm(isBg ? `Сигурни ли сте, че искате да изтриете запитването "${title}"?` : `Are you sure you want to delete "${title}"?`)) {
      storage.deleteRequest(reqId);
      showToast(isBg ? 'Запитването беше изтрито успешно.' : 'Request deleted successfully.', 'info');
    }
  };

  const handleCancelRequest = (reqId: string) => {
    storage.updateRequestStatus(reqId, 'Cancelled');
    showToast(isBg ? 'Запитването беше маркирано като отказано.' : 'Request marked as cancelled.', 'warning');
  };

  const handleAcceptOffer = (offer: BusinessOffer) => {
    storage.acceptOffer(offer.id);
    showToast(
      isBg
        ? `Поздравления! Приехте офертата от "${offer.businessName}". Резервацията е запазена.`
        : `Congratulations! You accepted the offer from "${offer.businessName}".`,
      'success'
    );
    setComparingOffers(null);
  };

  // Status badge styling
  const renderStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'Published':
        return (
          <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-3 py-1.5 fw-semibold small">
            <i className="bi bi-broadcast me-1"></i> {isBg ? 'Публикувано / Очаква оферти' : 'Published'}
          </span>
        );
      case 'Offers Received':
        return (
          <span className="badge bg-warning bg-opacity-15 text-dark border border-warning border-opacity-50 rounded-pill px-3 py-1.5 fw-bold small">
            <i className="bi bi-tag-fill me-1 text-warning"></i> {isBg ? 'Получени оферти' : 'Offers Received'}
          </span>
        );
      case 'Accepted':
        return (
          <span className="badge bg-success bg-opacity-15 text-success border border-success border-opacity-25 rounded-pill px-3 py-1.5 fw-bold small">
            <i className="bi bi-check-circle-fill me-1"></i> {isBg ? 'Приета оферта' : 'Accepted'}
          </span>
        );
      case 'Completed':
        return (
          <span className="badge bg-info bg-opacity-15 text-info border border-info border-opacity-25 rounded-pill px-3 py-1.5 fw-bold small">
            <i className="bi bi-trophy-fill me-1"></i> {isBg ? 'Завършено' : 'Completed'}
          </span>
        );
      case 'Cancelled':
        return (
          <span className="badge bg-secondary bg-opacity-15 text-muted border rounded-pill px-3 py-1.5 small">
            <i className="bi bi-x-circle me-1"></i> {isBg ? 'Отказано' : 'Cancelled'}
          </span>
        );
      default:
        return (
          <span className="badge bg-light text-dark border rounded-pill px-3 py-1.5 small">
            {status}
          </span>
        );
    }
  };

  // Categories list for filter
  const categoriesList = Array.from(new Set(requests.map((r) => r.categoryName).filter(Boolean)));

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      r.eventTitle.toLowerCase().includes(q) ||
      r.requirements.toLowerCase().includes(q) ||
      r.categoryName.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q);

    const matchesStatus = selectedStatus === 'ALL' || r.status === selectedStatus;
    const matchesCategory = selectedCategory === 'ALL' || r.categoryName === selectedCategory;
    const matchesCity = !selectedCity || r.city.toLowerCase() === selectedCity.toLowerCase();

    return matchesQuery && matchesStatus && matchesCategory && matchesCity;
  });

  // KPI calculations
  const totalCount = requests.length;
  const publishedCount = requests.filter((r) => r.status === 'Published').length;
  const offersReceivedCount = requests.filter((r) => r.status === 'Offers Received').length;
  const acceptedCount = requests.filter((r) => r.status === 'Accepted' || r.status === 'Completed').length;

  return (
    <div className="py-5 bg-light" style={{ minHeight: '88vh' }}>
      {/* Modals */}
      <RequestQuoteModal
        isOpen={isNewRequestModalOpen}
        onClose={() => setIsNewRequestModalOpen(false)}
      />

      <CompareOffersModal
        isOpen={!!comparingOffers}
        onClose={() => setComparingOffers(null)}
        offers={comparingOffers || []}
        onAcceptOffer={handleAcceptOffer}
      />

      <div className="container">
        {/* Breadcrumb Navigation */}
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small mb-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">
                {isBg ? 'Начало' : 'Home'}
              </Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/profile?tab=activity" className="text-decoration-none text-muted">
                {isBg ? 'Моят профил' : 'My Profile'}
              </Link>
            </li>
            <li className="breadcrumb-item active text-primary fw-semibold" aria-current="page">
              {isBg ? 'Моите запитвания' : 'My Requests'}
            </li>
          </ol>
        </nav>

        {/* Page Hero Header */}
        <div className="card border-0 rounded-4 shadow-sm p-4 p-md-5 mb-4 bg-white overflow-hidden position-relative">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4 position-relative" style={{ zIndex: 1 }}>
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1.5 fw-bold small">
                  <i className="bi bi-send-check me-1"></i> {isBg ? 'Клиентски панел' : 'Client Panel'}
                </span>
                <span className="badge bg-light text-muted border rounded-pill px-2.5 py-1 small">
                  {totalCount} {isBg ? 'запитвания' : 'requests'}
                </span>
              </div>
              <h1 className="display-6 fw-extrabold text-dark mb-2">
                {isBg ? 'Моите изпратени запитвания' : 'My Service Requests'}
              </h1>
              <p className="text-muted mb-0 max-w-2xl" style={{ fontSize: '1rem', lineHeight: '1.6' }}>
                {isBg
                  ? 'Проследявайте статуса на вашите запитвания за услуги, преглеждайте получените оферти от проверени изпълнители и избирайте най-изгодното предложение.'
                  : 'Track the status of your service requests, review incoming offers from verified vendors, compare pricing, and accept the best proposals.'}
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2 hover-scale"
                onClick={() => setIsNewRequestModalOpen(true)}
              >
                <i className="bi bi-plus-circle-fill"></i>
                <span>{isBg ? 'Ново запитване' : 'New Request'}</span>
              </button>
              <Link
                to="/profile?tab=activity"
                className="btn btn-outline-secondary rounded-pill px-4 py-2.5 fw-semibold d-flex align-items-center gap-2"
              >
                <i className="bi bi-person"></i>
                <span>{isBg ? 'Към профила' : 'Back to Profile'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Stat KPI Cards */}
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3 col-6">
            <div className="p-3 bg-white rounded-4 border border-light shadow-sm text-center transition-all hover-shadow">
              <div className="display-6 fw-extrabold text-primary mb-1">{totalCount}</div>
              <div className="text-muted small fw-semibold">
                {isBg ? 'Общо изпратени' : 'Total Requests'}
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3 col-6">
            <div className="p-3 bg-white rounded-4 border border-light shadow-sm text-center transition-all hover-shadow">
              <div className="display-6 fw-extrabold text-secondary mb-1">{publishedCount}</div>
              <div className="text-muted small fw-semibold">
                {isBg ? 'Очакващи оферти' : 'Awaiting Offers'}
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3 col-6">
            <div className="p-3 bg-white rounded-4 border border-light shadow-sm text-center transition-all hover-shadow">
              <div className="display-6 fw-extrabold text-warning mb-1">{offersReceivedCount}</div>
              <div className="text-muted small fw-semibold">
                {isBg ? 'С получени оферти' : 'Offers Received'}
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3 col-6">
            <div className="p-3 bg-white rounded-4 border border-light shadow-sm text-center transition-all hover-shadow">
              <div className="display-6 fw-extrabold text-success mb-1">{acceptedCount}</div>
              <div className="text-muted small fw-semibold">
                {isBg ? 'Приети / Завършени' : 'Accepted / Completed'}
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="card border-0 rounded-4 shadow-sm p-3 mb-4 bg-white">
          <div className="row g-2 align-items-center">
            {/* Search Input */}
            <div className="col-lg-4 col-12">
              <div className="input-group">
                <span className="input-group-text bg-light border-0 text-muted ps-3">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-light border-0 py-2"
                  placeholder={isBg ? 'Търсене по събитие, категория или изисквания...' : 'Search title, category, city...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    className="btn btn-light border-0 text-muted"
                    type="button"
                    onClick={() => setSearchQuery('')}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </div>

            {/* Status Filter */}
            <div className="col-lg-3 col-6">
              <select
                className="form-select bg-light border-0 rounded-3 py-2 fw-semibold text-dark"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички статуси' : 'All Statuses'}</option>
                <option value="Published">{isBg ? 'Публикувани (Очакващи)' : 'Published'}</option>
                <option value="Offers Received">{isBg ? 'С получени оферти' : 'Offers Received'}</option>
                <option value="Accepted">{isBg ? 'Приети оферти' : 'Accepted'}</option>
                <option value="Completed">{isBg ? 'Завършени' : 'Completed'}</option>
                <option value="Cancelled">{isBg ? 'Отказани' : 'Cancelled'}</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="col-lg-2 col-6">
              <select
                className="form-select bg-light border-0 rounded-3 py-2 fw-semibold text-dark"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички категории' : 'All Categories'}</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="col-lg-3 col-12">
              <CitySelect
                className="form-select bg-light border-0 rounded-3 py-2 fw-semibold text-dark"
                value={selectedCity}
                onChange={(val) => setSelectedCity(val)}
                language={language}
                includeAllOption={true}
                allOptionLabel={isBg ? 'Всички градове / области' : 'All Cities / Regions'}
              />
            </div>
          </div>
        </div>

        {/* Requests Feed */}
        {filteredRequests.length === 0 ? (
          <div className="card border-0 rounded-4 shadow-sm bg-white p-5 text-center">
            <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: 80, height: 80 }}>
              <i className="bi bi-inbox fs-1"></i>
            </div>
            <h4 className="fw-bold text-dark mb-2">
              {isBg ? 'Няма намерени запитвания' : 'No Requests Found'}
            </h4>
            <p className="text-muted small mb-4 max-w-md mx-auto">
              {searchQuery || selectedStatus !== 'ALL' || selectedCategory !== 'ALL' || selectedCity
                ? isBg
                  ? 'Няма резултати, отговарящи на избраните филтри. Опитайте да ги нулирате.'
                  : 'No requests matched your active filters. Try clearing your filters.'
                : isBg
                ? 'Все още нямате създадени клиентски запитвания за услуги. Изпратете първото си запитване и получете конкретни оферти от топ изпълнители!'
                : 'You have not submitted any quote requests yet. Create your first request to receive verified offers!'}
            </p>
            <div className="d-flex justify-content-center gap-2">
              {searchQuery || selectedStatus !== 'ALL' || selectedCategory !== 'ALL' || selectedCity ? (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4 py-2"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('ALL');
                    setSelectedCategory('ALL');
                    setSelectedCity('');
                  }}
                >
                  {isBg ? 'Изчисти филтрите' : 'Clear Filters'}
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-primary rounded-pill px-4 py-2 fw-bold"
                onClick={() => setIsNewRequestModalOpen(true)}
              >
                <i className="bi bi-plus-lg me-1"></i> {isBg ? 'Публикувай ново запитване' : 'Post New Request'}
              </button>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            {filteredRequests.map((req) => {
              const reqOffers = getOffersForRequest(req.id);
              const isExpanded = expandedRequestIds.has(req.id);

              return (
                <div key={req.id} className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden transition-all hover-shadow">
                  {/* Card Header & Summary Bar */}
                  <div className="p-4 border-bottom bg-light bg-opacity-25">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                          <span className="badge bg-primary rounded-pill px-3 py-1 font-monospace">
                            {req.categoryName}
                          </span>
                          {renderStatusBadge(req.status)}
                          <span className="text-muted small">
                            <i className="bi bi-clock me-1"></i>
                            {isBg ? `Публикувано на ${req.createdAt}` : `Posted on ${req.createdAt}`}
                          </span>
                        </div>
                        <h4 className="fw-extrabold text-dark mb-1">
                          {req.eventTitle}
                        </h4>
                      </div>

                      <div className="d-flex flex-wrap align-items-center gap-2">
                        {reqOffers.length > 0 && (
                          <button
                            type="button"
                            className={`btn btn-sm rounded-pill px-3.5 py-2 fw-bold d-flex align-items-center gap-2 ${
                              isExpanded ? 'btn-primary shadow-xs' : 'btn-outline-primary'
                            }`}
                            onClick={() => toggleExpand(req.id)}
                          >
                            <i className={`bi bi-tag-fill ${isExpanded ? 'text-white' : 'text-primary'}`}></i>
                            <span>
                              {isBg ? `Оферти (${reqOffers.length})` : `Offers (${reqOffers.length})`}
                            </span>
                            <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'} small`}></i>
                          </button>
                        )}

                        {req.eventId && (
                          <Link
                            to={`/events/${req.eventId}`}
                            className="btn btn-sm btn-light border rounded-pill px-3 py-2 fw-semibold text-secondary hover-primary"
                          >
                            <i className="bi bi-calendar-event me-1 text-primary"></i>
                            <span>{isBg ? 'Към събитието' : 'Event Workspace'}</span>
                          </Link>
                        )}

                        {/* Actions dropdown */}
                        <div className="dropdown">
                          <button
                            className="btn btn-light btn-sm rounded-circle p-2 border-0 shadow-none"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end rounded-3 shadow-sm border-0 small">
                            {req.status !== 'Cancelled' && req.status !== 'Accepted' && (
                              <li>
                                <button
                                  className="dropdown-item text-warning d-flex align-items-center gap-2"
                                  onClick={() => handleCancelRequest(req.id)}
                                >
                                  <i className="bi bi-x-circle"></i> {isBg ? 'Откажи запитването' : 'Cancel Request'}
                                </button>
                              </li>
                            )}
                            <li>
                              <button
                                className="dropdown-item text-danger d-flex align-items-center gap-2"
                                onClick={() => handleDeleteRequest(req.id, req.eventTitle)}
                              >
                                <i className="bi bi-trash"></i> {isBg ? 'Изтрий запитването' : 'Delete Request'}
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Badges Strip */}
                    <div className="d-flex flex-wrap gap-3 mt-3 pt-3 border-top small text-secondary">
                      <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-geo-alt-fill text-danger"></i>
                        <span className="fw-semibold text-dark">{req.city}</span>
                      </div>
                      <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-calendar-event text-primary"></i>
                        <span>{isBg ? `Дата: ${req.date}` : `Date: ${req.date}`}</span>
                      </div>
                      <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-people-fill text-info"></i>
                        <span>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                      </div>
                      <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-wallet2 text-success"></i>
                        <span>
                          {isBg ? 'Бюджет:' : 'Budget:'} <strong className="text-dark">€{req.budgetMin} – €{req.budgetMax}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Requirements Section */}
                  <div className="p-4">
                    <h6 className="fw-bold text-dark small text-uppercase mb-2" style={{ letterSpacing: '0.04em' }}>
                      {isBg ? 'Изисквания & Детайли за услугата:' : 'Requirements & Details:'}
                    </h6>
                    <p className="text-secondary mb-0" style={{ lineHeight: '1.6', fontSize: '0.94rem' }}>
                      {req.requirements}
                    </p>
                  </div>

                  {/* Offers Section (Collapsible / Expandable) */}
                  {reqOffers.length > 0 && isExpanded && (
                    <div className="p-4 bg-light border-top">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="d-flex align-items-center gap-2">
                          <i className="bi bi-inbox-fill text-primary"></i>
                          <h6 className="fw-extrabold text-dark mb-0">
                            {isBg ? `Получени оферти от професионалисти (${reqOffers.length})` : `Offers from Professionals (${reqOffers.length})`}
                          </h6>
                        </div>

                        {reqOffers.length >= 2 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-bold d-flex align-items-center gap-1.5"
                            onClick={() => setComparingOffers(reqOffers)}
                          >
                            <i className="bi bi-columns-gap"></i>
                            <span>{isBg ? 'Сравни офертите един до друг' : 'Compare Side-by-Side'}</span>
                          </button>
                        )}
                      </div>

                      <div className="row g-3">
                        {reqOffers.map((offer) => (
                          <div key={offer.id} className="col-12 col-xl-6">
                            <div className="card h-100 border rounded-4 p-3.5 bg-white shadow-xs transition-all hover-shadow">
                              <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                                <div className="d-flex align-items-center gap-3">
                                  <img
                                    src={offer.businessLogo}
                                    alt={offer.businessName}
                                    className="rounded-circle object-fit-cover shadow-xs"
                                    style={{ width: 48, height: 48 }}
                                  />
                                  <div>
                                    <div className="d-flex align-items-center gap-1.5">
                                      <Link
                                        to={`/business/${offer.businessSlug || offer.businessId}`}
                                        className="fw-bold text-dark text-decoration-none hover-primary"
                                      >
                                        {offer.businessName}
                                      </Link>
                                      {offer.businessVerified && <VerifiedBadge />}
                                    </div>
                                    <div className="d-flex align-items-center gap-2 small">
                                      <RatingStars rating={offer.businessRating} />
                                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                                        ({offer.businessReviewCount} {isBg ? 'отзива' : 'reviews'})
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="text-end">
                                  <div className="display-6 fw-extrabold text-dark mb-0" style={{ fontSize: '1.4rem' }}>
                                    €{offer.price}
                                  </div>
                                  <span className="text-muted small" style={{ fontSize: '0.74rem' }}>
                                    {offer.durationHours} {isBg ? 'часа ангажимент' : 'hours included'}
                                  </span>
                                </div>
                              </div>

                              <p className="text-secondary small mb-3" style={{ lineHeight: '1.5' }}>
                                {offer.description}
                              </p>

                              <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                                  <i className="bi bi-lightning-charge text-warning me-1"></i>
                                  {isBg ? `Отговор до ${offer.responseTimeMin} мин.` : `Replies in ${offer.responseTimeMin} min`}
                                </span>

                                <div className="d-flex gap-2">
                                  <Link
                                    to={`/messages`}
                                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-1 fw-semibold"
                                  >
                                    <i className="bi bi-chat-dots me-1"></i>
                                    {isBg ? 'Чат' : 'Chat'}
                                  </Link>

                                  {offer.status === 'Accepted' ? (
                                    <span className="badge bg-success bg-opacity-15 text-success rounded-pill px-3 py-1.5 fw-bold">
                                      <i className="bi bi-check-lg me-1"></i> {isBg ? 'Приета' : 'Accepted'}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="btn btn-success btn-sm rounded-pill px-3.5 py-1 fw-bold shadow-xs hover-scale"
                                      onClick={() => handleAcceptOffer(offer)}
                                    >
                                      <i className="bi bi-check-circle me-1"></i>
                                      {isBg ? 'Приеми офертата' : 'Accept Offer'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Empty offers notification bar */}
                  {reqOffers.length === 0 && (
                    <div className="p-3 bg-light bg-opacity-50 border-top text-center text-muted small">
                      <i className="bi bi-hourglass-split me-1 text-warning"></i>
                      {isBg
                        ? 'Запитването се разглежда от професионалисти в платформата. Очаквайте първите конкретни предложения скоро!'
                        : 'Your request is currently being reviewed by local professionals. Offers will appear here soon!'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
