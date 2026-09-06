import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { CustomerRequest } from '../../types';
import { SendOfferModal } from '../../components/business/SendOfferModal';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { getCityDisplayName } from '../../data/bulgariaLocations';

export const BusinessLeadsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [requests, setRequests] = useState<CustomerRequest[]>(() => storage.getRequests());
  const [selectedLead, setSelectedLead] = useState<CustomerRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const fetched = await storage.fetchRequests();
      setRequests(fetched);
    } catch (err) {
      console.warn('Notice loading leads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    const unsub = storage.subscribe(() => {
      setRequests(storage.getRequests());
    });
    return unsub;
  }, []);

  const handleRefresh = async () => {
    await loadRequests();
    showToast(
      isBg ? 'Запитванията бяха обновени от Firestore!' : 'Leads refreshed from Firestore!',
      'success'
    );
  };

  // Filter requests
  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.eventTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.requirements.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.categoryName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCity = selectedCity === 'ALL' || req.city.toLowerCase() === selectedCity.toLowerCase();
    const matchesCat =
      selectedCategory === 'ALL' ||
      req.categoryName.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCity && matchesCat;
  });

  const uniqueCities = Array.from(new Set(requests.map((r) => r.city).filter(Boolean)));
  const uniqueCategories = Array.from(new Set(requests.map((r) => r.categoryName).filter(Boolean)));

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="container">
        {/* Header with Stats & Actions */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1 fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
                <i className="bi bi-broadcast me-1"></i> {isBg ? 'Firestore Live Запитвания' : 'Firestore Live Feed'}
              </span>
              {isLoading && (
                <span className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true"></span>
              )}
            </div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? 'Клиентски запитвания (Leads)' : 'Qualified Customer Leads'}
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Реални запитвания от клиенти в България. Изпращайте директни оферти и договаряйте резервации.'
                : 'Live event requests from customers. Send instant custom proposals and secure bookings.'}
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-primary rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1.5 shadow-xs"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <i className={`bi bi-arrow-clockwise ${isLoading ? 'spin' : ''}`}></i>
              <span>{isBg ? 'Синхронизирай с Firestore' : 'Sync with Firestore'}</span>
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="card border-0 rounded-4 shadow-sm bg-white p-3 mb-4">
          <div className="row g-2 align-items-center">
            <div className="col-md-5 col-12">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                <input
                  type="text"
                  className="form-control rounded-pill ps-5 bg-light border-0"
                  placeholder={isBg ? 'Търси по събитие, категория, изисквания...' : 'Search leads by title or details...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3 col-6">
              <select
                className="form-select rounded-pill bg-light border-0"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички категории' : 'All Categories'}</option>
                {uniqueCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 col-6">
              <select
                className="form-select rounded-pill bg-light border-0"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички градове' : 'All Cities'}</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {getCityDisplayName(city, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-1 col-12 text-end">
              <span className="badge bg-light text-muted border px-2 py-1.5 small">
                {filteredRequests.length} {isBg ? 'бр.' : 'leads'}
              </span>
            </div>
          </div>
        </div>

        {/* Leads List */}
        {filteredRequests.length > 0 ? (
          <div className="row g-4">
            {filteredRequests.map((req) => (
              <div className="col-12" key={req.id}>
                <div className="card border-0 rounded-4 shadow-sm bg-white p-4 transition-all hover-shadow">
                  <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span className="match-score-badge">
                          <i className="bi bi-shield-check me-1"></i>
                          96% {isBg ? 'Съвпадение' : 'Match'}
                        </span>
                        <span className="badge bg-primary rounded-pill px-3 py-1 font-monospace">
                          {req.categoryName}
                        </span>
                        {req.offersCount !== undefined && req.offersCount > 0 && (
                          <span className="badge bg-warning text-dark rounded-pill px-2.5 py-1">
                            <i className="bi bi-tag-fill me-1"></i>
                            {req.offersCount} {isBg ? 'оферти' : 'offers'}
                          </span>
                        )}
                        <span className="badge bg-light text-muted border rounded-pill px-2 py-1" style={{ fontSize: '0.72rem' }}>
                          {req.createdAt}
                        </span>
                      </div>

                      <h4 className="fw-extrabold text-dark mb-2">{req.eventTitle}</h4>

                      <div className="d-flex flex-wrap align-items-center gap-3 text-muted small mb-3">
                        <span className="d-flex align-items-center gap-1">
                          <i className="bi bi-geo-alt-fill text-danger"></i>
                          <strong className="text-dark">{req.city}</strong>
                        </span>
                        <span>·</span>
                        <span className="d-flex align-items-center gap-1">
                          <i className="bi bi-calendar-event text-primary"></i>
                          <span className="text-dark">{req.date}</span>
                        </span>
                        <span>·</span>
                        <span className="d-flex align-items-center gap-1">
                          <i className="bi bi-people-fill text-info"></i>
                          <span>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                        </span>
                        <span>·</span>
                        <span className="fw-bold text-success font-monospace fs-6">
                          <i className="bi bi-wallet2 me-1"></i>
                          {isBg ? 'Бюджет:' : 'Budget:'} {req.budgetMin} – {req.budgetMax} лв.
                        </span>
                      </div>

                      <div className="p-3 bg-light rounded-3 border small mb-3" style={{ maxWidth: 900 }}>
                        <span className="fw-bold text-dark d-block mb-1 d-flex align-items-center gap-1.5">
                          <i className="bi bi-chat-left-text-fill text-secondary"></i>
                          {isBg ? 'Изисквания и детайли от клиента:' : 'Customer Requirements:'}
                        </span>
                        <p className="text-secondary mb-0" style={{ lineHeight: 1.5 }}>
                          {req.requirements}
                        </p>
                      </div>

                      <div className="text-muted small d-flex flex-wrap align-items-center gap-2">
                        <span>
                          {isBg ? 'Заявител:' : 'Client:'} <strong>{req.customerName}</strong>
                        </span>
                        {req.customerEmail && (
                          <>
                            <span>·</span>
                            <span>
                              <i className="bi bi-envelope me-1"></i>
                              {req.customerEmail}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-lg-end w-100 w-lg-auto mt-2 mt-lg-0">
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 text-nowrap w-100 w-lg-auto"
                        onClick={() => setSelectedLead(req)}
                      >
                        <i className="bi bi-lightning-charge-fill"></i>
                        <span>{isBg ? 'Изпрати бърза оферта' : 'Send Fast Proposal'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card border-0 rounded-4 shadow-sm bg-white p-5 text-center my-4">
            <div className="p-4 rounded-circle bg-light d-inline-flex align-items-center justify-content-center mb-3 text-muted mx-auto" style={{ width: 80, height: 80 }}>
              <i className="bi bi-inbox fs-1"></i>
            </div>
            <h4 className="fw-bold text-dark mb-2">
              {isBg ? 'Няма намерени клиентски запитвания' : 'No Customer Leads Found'}
            </h4>
            <p className="text-muted small mb-4" style={{ maxWidth: 450, margin: '0 auto' }}>
              {isBg
                ? 'В момента няма активни запитвания, съответстващи на зададените филтри, или базата данни се зарежда.'
                : 'No active leads match the current filters, or data is loading from the database.'}
            </p>
            <div>
              <button
                type="button"
                className="btn btn-primary rounded-pill px-4 py-2 fw-bold"
                onClick={handleRefresh}
              >
                <i className="bi bi-arrow-clockwise me-1"></i>
                {isBg ? 'Презареди от базата данни' : 'Reload from Database'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
