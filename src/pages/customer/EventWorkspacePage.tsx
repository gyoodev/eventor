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
import { BusinessOffer, Booking } from '../../types';

export const EventWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [event, setEvent] = useState(() => storage.getEventById(id || '') || storage.getEvents()[0]);
  const [tab, setTab] = useState<'overview' | 'checklist' | 'budget' | 'timeline' | 'vendors' | 'requests'>(
    (searchParams.get('tab') as any) || 'overview'
  );

  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [checkoutOffer, setCheckoutOffer] = useState<BusinessOffer | null>(null);

  useEffect(() => {
    return storage.subscribe(() => {
      const updated = storage.getEventById(id || '') || storage.getEvents()[0];
      if (updated) setEvent(updated);
    });
  }, [id]);

  const requests = storage.getRequests().filter((r) => r.eventId === event?.id || r.eventTitle === event?.title);
  const offers = storage.getOffers();
  const bookings = storage.getBookings().filter((b) => b.eventId === event?.id || b.eventTitle === event?.title);

  if (!event) {
    return (
      <div className="container py-5 text-center">
        <h4>Event not found</h4>
        <Link to="/dashboard" className="btn btn-primary rounded-pill mt-3">Back to Dashboard</Link>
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
      showToast(`PayPal Deposit paid! Booking with ${checkoutOffer.businessName} is confirmed.`, 'success');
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
                  <i className="bi bi-arrow-left me-1"></i> Dashboard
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
                <span><i className="bi bi-people-fill me-1 text-info"></i>{event.guestCount} guests</span>
                <span>·</span>
                <span><i className="bi bi-wallet2 me-1 text-success"></i>€{event.budget.toLocaleString()} budget</span>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-primary rounded-pill px-3 py-2 fw-bold shadow-xs d-flex align-items-center gap-2"
                onClick={() => setIsQuoteOpen(true)}
              >
                <i className="bi bi-send-fill"></i>
                <span>Request Quotes</span>
              </button>
              <button
                className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold"
                onClick={() => setIsCompareOpen(true)}
              >
                <i className="bi bi-columns-gap me-1"></i>
                <span>Compare Offers</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <ul className="nav nav-pills mt-4 border-top pt-3 gap-2">
            {[
              { key: 'overview', label: 'Overview', icon: 'bi-grid-1x2' },
              { key: 'checklist', label: `Checklist (${event.tasks.length})`, icon: 'bi-check2-square' },
              { key: 'budget', label: 'Budget Tracker', icon: 'bi-pie-chart' },
              { key: 'timeline', label: 'Timeline Schedule', icon: 'bi-clock-history' },
              { key: 'vendors', label: `Vendors & Bookings (${bookings.length})`, icon: 'bi-calendar-check' },
              { key: 'requests', label: `Broadcast Requests (${requests.length})`, icon: 'bi-send' },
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
                <h5 className="fw-bold text-dark mb-2">Event Notes & Concept</h5>
                <p className="text-secondary mb-0">{event.notes || 'No specific vision notes written yet.'}</p>
              </div>

              {/* Checklist Mini Preview */}
              <ChecklistTracker event={event} />
            </div>

            <div className="col-lg-4 col-12 d-flex flex-column gap-4">
              <CountdownTimer targetDate={event.date} title="COUNTDOWN TO THE BIG DAY" />

              {/* Key Vendors Summary */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <h5 className="fw-bold text-dark mb-3">Confirmed Vendors</h5>
                {bookings.length === 0 ? (
                  <p className="text-muted small">No vendors booked yet. Check your received offers.</p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {bookings.map((bk) => (
                      <div key={bk.id} className="p-2.5 rounded-3 bg-light border d-flex align-items-center gap-2">
                        <img src={bk.businessLogo} alt="" className="rounded-circle object-fit-cover" style={{ width: 34, height: 34 }} />
                        <div className="flex-grow-1">
                          <span className="fw-bold text-dark small d-block">{bk.businessName}</span>
                          <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{bk.businessCategory} · €{bk.totalAmount}</span>
                        </div>
                        <span className="badge bg-success rounded-pill" style={{ fontSize: '0.65rem' }}>Confirmed</span>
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
                <h4 className="fw-bold text-dark mb-1">Booked Vendors & Deposits</h4>
                <p className="text-muted small mb-0">Review contracts, deposit receipts, and direct messaging channels.</p>
              </div>
              <Link to="/businesses" className="btn btn-outline-primary rounded-pill px-3 py-1.5 fw-semibold small">
                + Book Another Service
              </Link>
            </div>

            <div className="row g-3">
              {bookings.map((bk) => (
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
                        <span>Total Service Value</span>
                        <span className="fw-bold text-dark">€{bk.totalAmount}</span>
                      </div>
                      <div className="d-flex justify-content-between text-muted mb-1">
                        <span>PayPal Escrow Deposit Paid</span>
                        <span className="fw-bold text-success">€{bk.depositAmount}</span>
                      </div>
                      <div className="d-flex justify-content-between text-muted">
                        <span>Status</span>
                        <span className="badge bg-success">{bk.status}</span>
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to="/messages" className="btn btn-primary rounded-pill btn-sm px-3 fw-semibold">
                        <i className="bi bi-chat-dots me-1"></i> Message Vendor
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Requests */}
        {tab === 'requests' && (
          <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h4 className="fw-bold text-dark mb-1">Broadcast Requests for this Event</h4>
                <p className="text-muted small mb-0">Customer requests sent out to service providers.</p>
              </div>
              <button className="btn btn-primary rounded-pill px-3 py-1.5 fw-semibold small" onClick={() => setIsQuoteOpen(true)}>
                + New Request
              </button>
            </div>

            <div className="row g-3">
              {requests.map((r) => (
                <div className="col-12" key={r.id}>
                  <div className="p-3.5 bg-light rounded-3 border d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="badge bg-primary rounded-pill px-2.5 py-1">{r.categoryName}</span>
                        <h6 className="fw-bold text-dark mb-0">Budget: €{r.budgetMin} – €{r.budgetMax}</h6>
                      </div>
                      <p className="text-secondary small mb-1">{r.requirements}</p>
                      <span className="text-muted small">Submitted {r.createdAt} · {r.offersCount} offers received</span>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to="/offers" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold text-nowrap">
                        View Offers ({r.offersCount})
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
