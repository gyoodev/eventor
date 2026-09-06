import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { ChecklistTracker } from '../../components/events/ChecklistTracker';
import { BudgetTracker } from '../../components/events/BudgetTracker';
import { TimelineTracker } from '../../components/events/TimelineTracker';
import { CountdownTimer } from '../../components/events/CountdownTimer';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { CompareOffersModal } from '../../components/marketplace/CompareOffersModal';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { useToast } from '../../components/common/ToastContext';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { BusinessOffer, Booking } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const EventWorkspacePage: React.FC = () => {
  const { language } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [event, setEvent] = useState(() => (id && id !== 'new' ? storage.getEventById(id) : storage.getEvents()[0]));
  const [tab, setTab] = useState<'overview' | 'checklist' | 'budget' | 'timeline' | 'vendors' | 'requests'>(
    (searchParams.get('tab') as any) || 'overview'
  );

  const [isWizardOpen, setIsWizardOpen] = useState(id === 'new');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [checkoutOffer, setCheckoutOffer] = useState<BusinessOffer | null>(null);

  useEffect(() => {
    return storage.subscribe(() => {
      const updated = (id && id !== 'new' ? storage.getEventById(id) : storage.getEvents()[0]);
      if (updated) setEvent(updated);
    });
  }, [id]);

  const requests = storage.getRequests().filter((r) => r.eventId === event?.id || r.eventTitle === event?.title);
  const offers = storage.getOffers();
  const bookings = storage.getBookings().filter((b) => b.eventId === event?.id || b.eventTitle === event?.title);

  if (!event) {
    return (
      <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
        <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
        <div className="container">
          <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 520 }}>
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
              style={{ width: 64, height: 64 }}
            >
              <i className="bi bi-calendar-heart fs-2"></i>
            </div>
            <h3 className="fw-extrabold text-dark mb-2">
              {language === 'bg' ? 'Няма намерено събитие' : 'No Event Found'}
            </h3>
            <p className="text-muted small mb-4">
              {language === 'bg'
                ? 'Все още нямате избрано активно събитие. Създайте вашето събитие, за да управлявате задачи, бюджет и оферти в реално време.'
                : 'You do not have an active event selected yet. Create your event workspace to manage checklists, budget allocations, and quotes in real-time.'}
            </p>
            <div className="d-flex justify-content-center gap-2">
              <button
                className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs d-flex align-items-center gap-2"
                onClick={() => setIsWizardOpen(true)}
              >
                <i className="bi bi-plus-lg"></i>
                <span>{language === 'bg' ? 'Създай ново събитие' : 'Create New Event'}</span>
              </button>
              <Link to="/dashboard" className="btn btn-outline-secondary rounded-pill px-4 py-2.5 fw-semibold">
                {language === 'bg' ? 'Обратно към таблото' : 'Back to Dashboard'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleAcceptOffer = (offer: BusinessOffer) => {
    setCheckoutOffer(offer);
  };

  const handlePaymentSuccess = (result?: PayPalSuccessResult) => {
    if (checkoutOffer) {
      storage.acceptOffer(checkoutOffer.id, result ? {
        paypalTransactionId: result.captureId || result.transactionId,
        paypalOrderId: result.orderId,
        paypalCaptureId: result.captureId,
        purchaseDescription: result.purchaseDescription,
        depositAmount: result.depositAmount,
        platformFee: result.platformFee,
        paymentMethod: 'PAYPAL',
      } : undefined);
      showToast(
        language === 'bg'
          ? `Капарото през PayPal е платено! Резервацията с ${checkoutOffer.businessName} е потвърдена.`
          : `PayPal Deposit paid! Booking with ${checkoutOffer.businessName} is confirmed.`,
        'success'
      );
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      {/* Modals */}
      <RequestQuoteModal isOpen={isQuoteOpen} onClose={() => setIsQuoteOpen(false)} />
      <CompareOffersModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        offers={offers}
        onAcceptOffer={handleAcceptOffer}
      />
      <PayPalCheckoutModal
        isOpen={!!checkoutOffer}
        onClose={() => setCheckoutOffer(null)}
        offer={checkoutOffer}
        onSuccess={handlePaymentSuccess}
      />

      <div className="container">
        {/* Workspace Top Header */}
        <div className="bg-white rounded-4 p-4 border border-light shadow-sm mb-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <Link to="/dashboard" className="text-muted text-decoration-none small">
                  <i className="bi bi-arrow-left me-1"></i> {language === 'bg' ? 'Табло' : 'Dashboard'}
                </Link>
                <span className="text-muted">/</span>
                <span className="badge bg-primary rounded-pill px-2.5 py-0.5 small">{event.eventType}</span>
              </div>
              <h2 className="fw-extrabold text-dark mb-1">{event.title}</h2>
              <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                <span><i className="bi bi-calendar3 me-1 text-primary"></i>{event.date}</span>
                <span>·</span>
                <span><i className="bi bi-geo-alt-fill me-1 text-danger"></i>{event.city}</span>
                <span>·</span>
                <span><i className="bi bi-people-fill me-1 text-info"></i>{event.guestCount} {language === 'bg' ? 'гости' : 'guests'}</span>
                <span>·</span>
                <span><i className="bi bi-wallet2 me-1 text-success"></i>€{event.budget.toLocaleString()} {language === 'bg' ? 'бюджет' : 'budget'}</span>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-primary rounded-pill px-3 py-2 fw-bold shadow-xs d-flex align-items-center gap-2"
                onClick={() => setIsQuoteOpen(true)}
              >
                <i className="bi bi-send-fill"></i>
                <span>{language === 'bg' ? 'Запитване за оферта' : 'Request Quotes'}</span>
              </button>
              <button
                className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold"
                onClick={() => setIsCompareOpen(true)}
              >
                <i className="bi bi-columns-gap me-1"></i>
                <span>{language === 'bg' ? 'Сравни оферти' : 'Compare Offers'}</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <ul className="nav nav-pills mt-4 border-top pt-3 gap-2">
            {[
              { key: 'overview', label: language === 'bg' ? 'Общ преглед' : 'Overview', icon: 'bi-grid-1x2' },
              {
                key: 'checklist',
                label: language === 'bg' ? `Контролен списък (${event.tasks.length})` : `Checklist (${event.tasks.length})`,
                icon: 'bi-check2-square',
              },
              { key: 'budget', label: language === 'bg' ? 'Бюджетен планьор' : 'Budget Tracker', icon: 'bi-pie-chart' },
              { key: 'timeline', label: language === 'bg' ? 'Дневен график' : 'Timeline Schedule', icon: 'bi-clock-history' },
              {
                key: 'vendors',
                label: language === 'bg' ? `Изпълнители и резервации (${bookings.length})` : `Vendors & Bookings (${bookings.length})`,
                icon: 'bi-calendar-check',
              },
              {
                key: 'requests',
                label: language === 'bg' ? `Публични запитвания (${requests.length})` : `Broadcast Requests (${requests.length})`,
                icon: 'bi-send',
              },
            ].map((t) => (
              <li className="nav-item" key={t.key}>
                <button
                  className={`nav-link rounded-pill px-3.5 py-2 fw-semibold d-flex align-items-center gap-2 ${
                    tab === t.key ? 'active bg-primary text-white' : 'text-secondary hover-bg-light'
                  }`}
                  onClick={() => setTab(t.key as any)}
                >
                  <i className={`bi ${t.icon}`}></i>
                  <span>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Tab 1: Overview */}
        {tab === 'overview' && (
          <div className="row g-4">
            <div className="col-lg-8 col-12 d-flex flex-column gap-4">
              {/* Event Notes Card */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <h5 className="fw-bold text-dark mb-2">
                  {language === 'bg' ? 'Бележки и концепция за събитието' : 'Event Notes & Concept'}
                </h5>
                <p className="text-secondary mb-0">
                  {event.notes || (language === 'bg' ? 'Все още няма въведени концептуални бележки.' : 'No specific vision notes written yet.')}
                </p>
              </div>

              {/* Checklist Mini Preview */}
              <ChecklistTracker event={event} />
            </div>

            <div className="col-lg-4 col-12 d-flex flex-column gap-4">
              <CountdownTimer
                targetDate={event.date}
                title={language === 'bg' ? 'ВРЕМЕ ДО ГОЛЕМИЯ ДЕН' : 'COUNTDOWN TO THE BIG DAY'}
              />

              {/* Key Vendors Summary */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <h5 className="fw-bold text-dark mb-3">
                  {language === 'bg' ? 'Потвърдени изпълнители' : 'Confirmed Vendors'}
                </h5>
                {bookings.length === 0 ? (
                  <p className="text-muted small">
                    {language === 'bg' ? 'Все още нямате резервирани изпълнители. Проверете получените оферти.' : 'No vendors booked yet. Check your received offers.'}
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {bookings.map((bk) => (
                      <div key={bk.id} className="p-2.5 rounded-3 bg-light border d-flex align-items-center gap-2">
                        <img src={bk.businessLogo} alt="" className="rounded-circle object-fit-cover" style={{ width: 34, height: 34 }} />
                        <div className="flex-grow-1">
                          <span className="fw-bold text-dark small d-block">{bk.businessName}</span>
                          <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{bk.businessCategory} · €{bk.totalAmount}</span>
                        </div>
                        <span className="badge bg-success rounded-pill" style={{ fontSize: '0.65rem' }}>
                          {language === 'bg' ? 'Потвърдено' : 'Confirmed'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Checklist */}
        {tab === 'checklist' && <ChecklistTracker event={event} />}

        {/* Tab 3: Budget */}
        {tab === 'budget' && <BudgetTracker event={event} />}

        {/* Tab 4: Timeline */}
        {tab === 'timeline' && <TimelineTracker event={event} />}

        {/* Tab 5: Vendors */}
        {tab === 'vendors' && (
          <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h4 className="fw-bold text-dark mb-1">
                  {language === 'bg' ? 'Резервирани изпълнители и капаро' : 'Booked Vendors & Deposits'}
                </h4>
                <p className="text-muted small mb-0">
                  {language === 'bg'
                    ? 'Преглед на договори, разписки за депозити и директна комуникация.'
                    : 'Review contracts, deposit receipts, and direct messaging channels.'}
                </p>
              </div>
              <Link to="/businesses" className="btn btn-outline-primary rounded-pill px-3 py-1.5 fw-semibold small">
                {language === 'bg' ? '+ Резервирай друга услуга' : '+ Book Another Service'}
              </Link>
            </div>

            <div className="row g-3">
              {bookings.length === 0 ? (
                <div className="col-12 py-4 text-center text-muted">
                  {language === 'bg' ? 'Нямате резервирани услуги за това събитие.' : 'No booked vendors for this event yet.'}
                </div>
              ) : (
                bookings.map((bk) => (
                  <div className="col-md-6 col-12" key={bk.id}>
                    <div className="p-4 bg-light rounded-4 border">
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <img src={bk.businessLogo} alt={bk.businessName} className="rounded-circle shadow-xs" style={{ width: 52, height: 52 }} />
                        <div>
                          <h5 className="fw-bold text-dark mb-0">{bk.businessName}</h5>
                          <span className="badge bg-primary text-white rounded-pill px-2.5 py-0.5 small">{bk.businessCategory}</span>
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-3 border mb-3 small">
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>{language === 'bg' ? 'Обща стойност на услугата' : 'Total Service Value'}</span>
                          <span className="fw-bold text-dark">€{bk.totalAmount}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>{language === 'bg' ? 'Платено PayPal капаро (Ескроу)' : 'PayPal Escrow Deposit Paid'}</span>
                          <span className="fw-bold text-success">€{bk.depositAmount}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>{language === 'bg' ? 'Статус' : 'Status'}</span>
                          <span className="badge bg-success">{bk.status}</span>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <Link to="/messages" className="btn btn-primary rounded-pill btn-sm px-3 fw-semibold">
                          <i className="bi bi-chat-dots me-1"></i> {language === 'bg' ? 'Чат с изпълнителя' : 'Message Vendor'}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Requests */}
        {tab === 'requests' && (
          <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h4 className="fw-bold text-dark mb-1">
                  {language === 'bg' ? 'Публични запитвания за това събитие' : 'Broadcast Requests for this Event'}
                </h4>
                <p className="text-muted small mb-0">
                  {language === 'bg' ? 'Запитвания, изпратени към доставчици на съответните услуги.' : 'Customer requests sent out to service providers.'}
                </p>
              </div>
              <button className="btn btn-primary rounded-pill px-3 py-1.5 fw-semibold small" onClick={() => setIsQuoteOpen(true)}>
                {language === 'bg' ? '+ Ново запитване' : '+ New Request'}
              </button>
            </div>

            <div className="row g-3">
              {requests.length === 0 ? (
                <div className="col-12 py-4 text-center text-muted">
                  {language === 'bg' ? 'Няма активни запитвания за това събитие.' : 'No broadcast requests for this event yet.'}
                </div>
              ) : (
                requests.map((r) => (
                  <div className="col-12" key={r.id}>
                    <div className="p-3.5 bg-light rounded-3 border d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge bg-primary rounded-pill px-2.5 py-1">{r.categoryName}</span>
                          <h6 className="fw-bold text-dark mb-0">
                            {language === 'bg' ? 'Бюджет:' : 'Budget:'} €{r.budgetMin} – €{r.budgetMax}
                          </h6>
                        </div>
                        <p className="text-secondary small mb-1">{r.requirements}</p>
                        <span className="text-muted small">
                          {language === 'bg'
                            ? `Изпратено на ${r.createdAt} · ${r.offersCount} получени оферти`
                            : `Submitted ${r.createdAt} · ${r.offersCount} offers received`}
                        </span>
                      </div>
                      <div className="d-flex gap-2">
                        <Link to="/offers" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold text-nowrap">
                          {language === 'bg' ? `Виж оферти (${r.offersCount})` : `View Offers (${r.offersCount})`}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
