import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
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
import { BusinessOffer, CustomerEvent, EventType } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';

export const EventWorkspacePage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [allEvents, setAllEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [event, setEvent] = useState<CustomerEvent | undefined>(() => {
    if (id && id !== 'new') {
      return storage.getEventById(id) || storage.getEvents().find((e) => e.id === id);
    }
    return storage.getEvents()[0];
  });

  const [tab, setTab] = useState<'overview' | 'checklist' | 'budget' | 'timeline' | 'vendors' | 'requests'>(
    (searchParams.get('tab') as any) || 'overview'
  );

  const [isWizardOpen, setIsWizardOpen] = useState(id === 'new');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [checkoutOffer, setCheckoutOffer] = useState<BusinessOffer | null>(null);

  // Edit Event Form State
  const [editTitle, setEditTitle] = useState('');
  const [editEventType, setEditEventType] = useState<EventType>('Wedding');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('16:00');
  const [editCity, setEditCity] = useState('Sofia');
  const [editVenueName, setEditVenueName] = useState('');
  const [editGuestCount, setEditGuestCount] = useState(100);
  const [editBudget, setEditBudget] = useState(10000);
  const [editNotes, setEditNotes] = useState('');

  // Handle URL ID Changes and initial loading
  useEffect(() => {
    if (id === 'new') {
      setIsWizardOpen(true);
      const first = storage.getEvents()[0];
      if (first) setEvent(first);
    } else if (id) {
      const found = storage.getEventById(id) || storage.getEvents().find((e) => e.id === id);
      if (found) {
        setEvent(found);
      } else {
        storage.fetchEvents().then((items) => {
          const match = items.find((e) => e.id === id);
          if (match) {
            setEvent(match);
          } else if (items.length > 0) {
            setEvent(items[0]);
          }
        });
      }
    } else {
      const first = storage.getEvents()[0];
      if (first) {
        setEvent(first);
      } else {
        storage.fetchEvents().then((items) => {
          if (items.length > 0) setEvent(items[0]);
        });
      }
    }
  }, [id]);

  // Subscribe to storage updates
  useEffect(() => {
    return storage.subscribe(() => {
      const currentList = storage.getEvents();
      setAllEvents(currentList);
      if (id && id !== 'new') {
        const updated = storage.getEventById(id) || currentList.find((e) => e.id === id);
        if (updated) setEvent(updated);
      } else {
        if (currentList.length > 0) {
          setEvent((prev) => (prev ? currentList.find((e) => e.id === prev.id) || currentList[0] : currentList[0]));
        } else {
          setEvent(undefined);
        }
      }
    });
  }, [id]);

  // Open Edit Modal
  const openEditModal = () => {
    if (!event) return;
    setEditTitle(event.title);
    setEditEventType(event.eventType || event.type || 'Wedding');
    setEditDate(event.date);
    setEditTime(event.time || '16:00');
    setEditCity(event.city || event.location || 'София');
    setEditVenueName(event.venueName || '');
    setEditGuestCount(event.guestCount || 100);
    setEditBudget(event.budget || 10000);
    setEditNotes(event.notes || '');
    setIsEditModalOpen(true);
  };

  // Save Edited Event
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!event || !editTitle.trim()) return;

    const updated: CustomerEvent = {
      ...event,
      title: editTitle.trim(),
      eventType: editEventType,
      type: editEventType,
      date: editDate,
      time: editTime,
      city: editCity.trim(),
      location: editCity.trim(),
      venueName: editVenueName.trim(),
      guestCount: Number(editGuestCount) || 0,
      budget: Number(editBudget) || 0,
      notes: editNotes.trim(),
    };

    storage.saveEvent(updated);
    setEvent(updated);
    setIsEditModalOpen(false);
    showToast(
      isBg ? `Събитието "${updated.title}" беше успешно обновено!` : `Event "${updated.title}" updated successfully!`,
      'success'
    );
  };

  // Delete Current Event
  const confirmDeleteEvent = () => {
    if (!event) return;
    const deletedTitle = event.title;
    const deletedId = event.id;
    setIsDeleteModalOpen(false);
    storage.deleteEvent(deletedId);
    showToast(
      isBg ? `Събитието "${deletedTitle}" беше изтрито.` : `Event "${deletedTitle}" has been deleted.`,
      'info'
    );

    const remaining = storage.getEvents().filter((e) => e.id !== deletedId);
    if (remaining.length > 0) {
      navigate(`/events/${remaining[0].id}`);
    } else {
      navigate('/events');
    }
  };

  // Callback when a new event is created from the wizard modal
  const handleEventCreated = (newEvent: CustomerEvent) => {
    setEvent(newEvent);
    setIsWizardOpen(false);
    showToast(
      isBg ? `Събитието "${newEvent.title}" е създадено успешно!` : `Event "${newEvent.title}" created successfully!`,
      'success'
    );
    navigate(`/events/${newEvent.id}`);
  };

  const requests = event ? storage.getRequests().filter((r) => r.eventId === event.id || r.eventTitle === event.title) : [];
  const offers = storage.getOffers();
  const bookings = event ? storage.getBookings().filter((b) => b.eventId === event.id || b.eventTitle === event.title) : [];

  if (!event) {
    return (
      <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
        <EventWizardModal
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onCreated={handleEventCreated}
        />
        <div className="container">
          <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 540 }}>
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
              style={{ width: 68, height: 68 }}
            >
              <i className="bi bi-calendar-plus fs-2"></i>
            </div>
            <h3 className="fw-extrabold text-dark mb-2">
              {isBg ? 'Няма намерено събитие' : 'No Event Selected'}
            </h3>
            <p className="text-muted small mb-4">
              {isBg
                ? 'Все още нямате създадено събитие или избраното ID не съществува. Създайте вашето събитие сега, за да управлявате бюджета, графика и запитванията си.'
                : 'You do not have an event created yet. Start planning your special day with our automated task tracker, budget allocations, and quotes.'}
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <button
                className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs d-flex align-items-center gap-2"
                onClick={() => setIsWizardOpen(true)}
              >
                <i className="bi bi-plus-lg"></i>
                <span>{isBg ? 'Създай ново събитие' : 'Create New Event'}</span>
              </button>
              <Link to="/events" className="btn btn-outline-secondary rounded-pill px-4 py-2.5 fw-semibold">
                {isBg ? 'Към списъка със събития' : 'View All Events'}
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
      storage.acceptOffer(
        checkoutOffer.id,
        result
          ? {
              paypalTransactionId: result.captureId || result.transactionId,
              paypalOrderId: result.orderId,
              paypalCaptureId: result.captureId,
              purchaseDescription: result.purchaseDescription,
              depositAmount: result.depositAmount,
              platformFee: result.platformFee,
              paymentMethod: 'PAYPAL',
            }
          : undefined
      );
      showToast(
        isBg
          ? `Капарото през PayPal е платено! Резервацията с ${checkoutOffer.businessName} е потвърдена.`
          : `PayPal Deposit paid! Booking with ${checkoutOffer.businessName} is confirmed.`,
        'success'
      );
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      {/* Modals */}
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCreated={handleEventCreated}
      />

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

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && event && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1075 }}
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow-xl overflow-hidden">
              <div className="modal-body p-4 text-center">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger mb-3"
                  style={{ width: 64, height: 64 }}
                >
                  <i className="bi bi-exclamation-triangle-fill fs-2"></i>
                </div>
                <h4 className="fw-extrabold text-dark mb-2">
                  {isBg ? 'Изтриване на събитие' : 'Delete Event'}
                </h4>
                <p className="text-muted small mb-4">
                  {isBg
                    ? `Сигурни ли сте, че искате да изтриете "${event.title}"? Всички данни за бюджета, чеклиста и графика ще бъдат премахнати.`
                    : `Are you sure you want to delete "${event.title}"? All budget records, checklists, and timelines will be permanently removed.`}
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setIsDeleteModalOpen(false)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger rounded-pill px-4 fw-semibold shadow-xs"
                    onClick={confirmDeleteEvent}
                  >
                    <i className="bi bi-trash me-1"></i>
                    {isBg ? 'Да, изтрий' : 'Yes, Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {isEditModalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1070 }}
          onClick={() => setIsEditModalOpen(false)}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                  <i className="bi bi-pencil-square text-primary"></i>
                  {isBg ? 'Редактиране на събитие' : 'Edit Event Workspace'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setIsEditModalOpen(false)}></button>
              </div>

              <form onSubmit={handleSaveEdit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-8 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Заглавие на събитието' : 'Event Title'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-4 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Тип събитие' : 'Event Category'}
                      </label>
                      <select
                        className="form-select rounded-3"
                        value={editEventType}
                        onChange={(e) => setEditEventType(e.target.value as EventType)}
                      >
                        <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                        <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                        <option value="Corporate Event">{isBg ? 'Корпоративно събитие' : 'Corporate Event'}</option>
                        <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                        <option value="Baptism">{isBg ? 'Кръщене' : 'Baptism'}</option>
                        <option value="Anniversary">{isBg ? 'Юбилей' : 'Anniversary'}</option>
                        <option value="Conference">{isBg ? 'Конференция' : 'Conference'}</option>
                        <option value="Other">{isBg ? 'Друго' : 'Other'}</option>
                      </select>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Дата на събитието' : 'Date of Event'}
                      </label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Начален час' : 'Start Time'}
                      </label>
                      <input
                        type="time"
                        className="form-control rounded-3"
                        value={editTime}
                        onChange={(e) => setEditTime(e.target.value)}
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Град / Населено място' : 'City / Location'}
                      </label>
                      <CitySelect
                        className="form-select rounded-3"
                        value={editCity}
                        onChange={(val) => setEditCity(val)}
                        language={language}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Име на локация / Зала' : 'Venue / Hall Name'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editVenueName}
                        onChange={(e) => setEditVenueName(e.target.value)}
                        placeholder="напр. Резиденция Бояна, Хотел Маринела..."
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Брой поканени гости' : 'Guest Count'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        className="form-control rounded-3"
                        value={editGuestCount}
                        onChange={(e) => setEditGuestCount(Number(e.target.value))}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Прогнозен бюджет (€)' : 'Estimated Budget (€)'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">€</span>
                        <input
                          type="number"
                          min="100"
                          step="100"
                          className="form-control rounded-end-3"
                          value={editBudget}
                          onChange={(e) => setEditBudget(Number(e.target.value))}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Бележки и концептуална визия' : 'Event Vision & Notes'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder={
                          isBg
                            ? 'Специфични изисквания за стил, програма, музикални предпочитания...'
                            : 'Specific style notes, entertainment preferences, or special requests...'
                        }
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top bg-light px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-check2 me-1"></i>
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {/* Workspace Top Header */}
        <div className="bg-white rounded-4 p-4 border border-light shadow-sm mb-4">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
            <div>
              {/* Breadcrumbs & Event Switcher Dropdown */}
              <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <Link to="/events" className="text-muted text-decoration-none small d-flex align-items-center gap-1">
                  <i className="bi bi-calendar-range text-primary"></i>
                  <span className="fw-semibold">{isBg ? 'Всички събития' : 'All Events'}</span>
                </Link>
                <span className="text-muted">/</span>

                {/* Event Switcher Dropdown */}
                <div className="dropdown">
                  <button
                    type="button"
                    className="btn btn-light btn-sm border rounded-pill px-2.5 py-1 fw-bold text-dark d-flex align-items-center gap-1.5 dropdown-toggle shadow-2xs"
                    data-bs-toggle="dropdown"
                    title={isBg ? 'Превключи към друго събитие' : 'Switch Event'}
                  >
                    <i className="bi bi-arrow-left-right text-primary"></i>
                    <span className="text-truncate" style={{ maxWidth: 180 }}>
                      {event.title}
                    </span>
                  </button>
                  <ul className="dropdown-menu shadow-lg border-0 rounded-4 p-2" style={{ minWidth: 280 }}>
                    <li className="px-3 py-1.5 text-muted small fw-bold text-uppercase" style={{ fontSize: '0.68rem' }}>
                      {isBg ? 'Вашите събития' : 'Your Events'} ({allEvents.length})
                    </li>
                    {allEvents.map((ev) => (
                      <li key={ev.id}>
                        <button
                          type="button"
                          className={`dropdown-item rounded-3 py-2 px-3 small d-flex align-items-center justify-content-between ${
                            ev.id === event.id ? 'bg-primary text-white fw-bold' : 'hover-bg-light'
                          }`}
                          onClick={() => navigate(`/events/${ev.id}`)}
                        >
                          <span className="text-truncate me-2">{ev.title}</span>
                          <span
                            className={`badge rounded-pill ${
                              ev.id === event.id ? 'bg-white text-primary' : 'bg-secondary bg-opacity-10 text-secondary'
                            }`}
                            style={{ fontSize: '0.65rem' }}
                          >
                            {ev.eventType || ev.type}
                          </span>
                        </button>
                      </li>
                    ))}
                    <li><hr className="dropdown-divider my-1" /></li>
                    <li>
                      <button
                        type="button"
                        className="dropdown-item rounded-3 py-2 px-3 small text-primary fw-semibold d-flex align-items-center gap-2"
                        onClick={() => setIsWizardOpen(true)}
                      >
                        <i className="bi bi-plus-circle-fill"></i>
                        <span>{isBg ? '+ Създай ново събитие' : '+ Create New Event'}</span>
                      </button>
                    </li>
                    <li>
                      <Link
                        to="/events"
                        className="dropdown-item rounded-3 py-2 px-3 small text-secondary d-flex align-items-center gap-2"
                      >
                        <i className="bi bi-grid-fill"></i>
                        <span>{isBg ? 'Всички мои събития (Списък)' : 'All Events Overview'}</span>
                      </Link>
                    </li>
                  </ul>
                </div>

                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2.5 py-0.5 small fw-bold">
                  {event.eventType || event.type}
                </span>
              </div>

              {/* Event Title */}
              <h2 className="fw-extrabold text-dark mb-2">{event.title}</h2>

              {/* Metadata Badges Strip */}
              <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                <span>
                  <i className="bi bi-calendar3 me-1 text-primary"></i>
                  <strong>{event.date}</strong> {event.time && `· ${event.time}`}
                </span>
                <span>·</span>
                <span>
                  <i className="bi bi-geo-alt-fill me-1 text-danger"></i>
                  {event.city || event.location} {event.venueName && `(${event.venueName})`}
                </span>
                <span>·</span>
                <span>
                  <i className="bi bi-people-fill me-1 text-info"></i>
                  {event.guestCount} {isBg ? 'гости' : 'guests'}
                </span>
                <span>·</span>
                <span>
                  <i className="bi bi-wallet2 me-1 text-success"></i>
                  <strong className="text-success">€{event.budget.toLocaleString()}</strong> {isBg ? 'бюджет' : 'budget'}
                </span>
              </div>
            </div>

            {/* Action Buttons Toolbar: Edit, Delete, Add New Event, Quotes */}
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn btn-primary rounded-pill px-3 py-2 fw-bold shadow-xs d-flex align-items-center gap-1.5"
                onClick={() => setIsWizardOpen(true)}
                title={isBg ? 'Създай ново събитие' : 'Create New Event'}
              >
                <i className="bi bi-plus-lg"></i>
                <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline-primary rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1.5"
                onClick={openEditModal}
                title={isBg ? 'Редактирай данни за събитието' : 'Edit Event Details'}
              >
                <i className="bi bi-pencil-square"></i>
                <span>{isBg ? 'Редактирай' : 'Edit'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline-danger rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1.5"
                onClick={() => setIsDeleteModalOpen(true)}
                title={isBg ? 'Изтрий това събитие' : 'Delete this Event'}
              >
                <i className="bi bi-trash"></i>
                <span>{isBg ? 'Изтрий' : 'Delete'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1.5"
                onClick={() => setIsQuoteOpen(true)}
              >
                <i className="bi bi-send-fill text-primary"></i>
                <span>{isBg ? 'Запитване' : 'Request Quotes'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1.5"
                onClick={() => setIsCompareOpen(true)}
              >
                <i className="bi bi-columns-gap"></i>
                <span>{isBg ? 'Сравни' : 'Compare'}</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <ul className="nav nav-pills mt-4 border-top pt-3 gap-2 flex-nowrap overflow-x-auto pb-1">
            {[
              { key: 'overview', label: isBg ? 'Общ преглед' : 'Overview', icon: 'bi-grid-1x2' },
              {
                key: 'checklist',
                label: isBg ? `Контролен списък (${event.tasks.length})` : `Checklist (${event.tasks.length})`,
                icon: 'bi-check2-square',
              },
              { key: 'budget', label: isBg ? 'Бюджетен планьор' : 'Budget Tracker', icon: 'bi-pie-chart' },
              { key: 'timeline', label: isBg ? 'Дневен график' : 'Timeline Schedule', icon: 'bi-clock-history' },
              {
                key: 'vendors',
                label: isBg ? `Изпълнители и резервации (${bookings.length})` : `Vendors & Bookings (${bookings.length})`,
                icon: 'bi-calendar-check',
              },
              {
                key: 'requests',
                label: isBg ? `Публични запитвания (${requests.length})` : `Broadcast Requests (${requests.length})`,
                icon: 'bi-send',
              },
            ].map((t) => (
              <li className="nav-item" key={t.key}>
                <button
                  className={`nav-link rounded-pill px-3.5 py-2 fw-semibold d-flex align-items-center gap-2 text-nowrap ${
                    tab === t.key ? 'active bg-primary text-white shadow-xs' : 'text-secondary hover-bg-light'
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
              {/* Event Notes & Concept Card */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h5 className="fw-bold text-dark mb-0">
                    {isBg ? 'Бележки и концепция за събитието' : 'Event Notes & Concept'}
                  </h5>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-primary text-decoration-none p-0 fw-semibold"
                    onClick={openEditModal}
                  >
                    <i className="bi bi-pencil me-1"></i> {isBg ? 'Редактирай' : 'Edit'}
                  </button>
                </div>
                <p className="text-secondary mb-0">
                  {event.notes || (isBg ? 'Все още няма въведени концептуални бележки. Кликнете "Редактирай", за да добавите вашата визия.' : 'No specific vision notes written yet. Click "Edit" to add your concept.')}
                </p>
              </div>

              {/* Checklist Tracker Preview */}
              <ChecklistTracker event={event} />
            </div>

            <div className="col-lg-4 col-12 d-flex flex-column gap-4">
              <CountdownTimer
                targetDate={event.date}
                time={event.time}
                title={isBg ? 'ВРЕМЕ ДО ГОЛЕМИЯ ДЕН' : 'COUNTDOWN TO THE BIG DAY'}
              />

              {/* Key Vendors Summary Card */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-dark mb-0">
                    {isBg ? 'Потвърдени изпълнители' : 'Confirmed Vendors'}
                  </h5>
                  <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1 small">
                    {bookings.length} {isBg ? 'резервации' : 'bookings'}
                  </span>
                </div>
                {bookings.length === 0 ? (
                  <div className="text-center py-3">
                    <p className="text-muted small mb-3">
                      {isBg
                        ? 'Все още нямате потвърдени резервации за това събитие.'
                        : 'No booked vendors for this event yet.'}
                    </p>
                    <Link to="/businesses" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold">
                      {isBg ? 'Намери изпълнители' : 'Browse Vendors'}
                    </Link>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {bookings.map((bk) => (
                      <div key={bk.id} className="p-2.5 rounded-3 bg-light border d-flex align-items-center gap-2">
                        <img
                          src={bk.businessLogo}
                          alt=""
                          className="rounded-circle object-fit-cover shadow-2xs"
                          style={{ width: 34, height: 34 }}
                        />
                        <div className="flex-grow-1 overflow-hidden">
                          <span className="fw-bold text-dark small d-block text-truncate">{bk.businessName}</span>
                          <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                            {bk.businessCategory} · €{bk.totalAmount}
                          </span>
                        </div>
                        <span className="badge bg-success rounded-pill" style={{ fontSize: '0.65rem' }}>
                          {isBg ? 'Потвърдено' : 'Confirmed'}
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
                  {isBg ? 'Резервирани изпълнители и капаро' : 'Booked Vendors & Deposits'}
                </h4>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Преглед на договори, разписки за депозити и директна комуникация.'
                    : 'Review contracts, deposit receipts, and direct messaging channels.'}
                </p>
              </div>
              <Link to="/businesses" className="btn btn-outline-primary rounded-pill px-3 py-1.5 fw-semibold small">
                {isBg ? '+ Резервирай друга услуга' : '+ Book Another Service'}
              </Link>
            </div>

            <div className="row g-3">
              {bookings.length === 0 ? (
                <div className="col-12 py-4 text-center text-muted">
                  {isBg ? 'Нямате резервирани услуги за това събитие.' : 'No booked vendors for this event yet.'}
                </div>
              ) : (
                bookings.map((bk) => (
                  <div className="col-md-6 col-12" key={bk.id}>
                    <div className="p-4 bg-light rounded-4 border">
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <img
                          src={bk.businessLogo}
                          alt={bk.businessName}
                          className="rounded-circle shadow-xs"
                          style={{ width: 52, height: 52 }}
                        />
                        <div>
                          <h5 className="fw-bold text-dark mb-0">{bk.businessName}</h5>
                          <span className="badge bg-primary text-white rounded-pill px-2.5 py-0.5 small">
                            {bk.businessCategory}
                          </span>
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-3 border mb-3 small">
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>{isBg ? 'Обща стойност на услугата' : 'Total Service Value'}</span>
                          <span className="fw-bold text-dark">€{bk.totalAmount}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>{isBg ? 'Платено PayPal капаро (Ескроу)' : 'PayPal Escrow Deposit Paid'}</span>
                          <span className="fw-bold text-success">€{bk.depositAmount}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>{isBg ? 'Статус' : 'Status'}</span>
                          <span className="badge bg-success">{bk.status}</span>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <Link to="/messages" className="btn btn-primary rounded-pill btn-sm px-3 fw-semibold">
                          <i className="bi bi-chat-dots me-1"></i> {isBg ? 'Чат с изпълнителя' : 'Message Vendor'}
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
                  {isBg ? 'Публични запитвания за това събитие' : 'Broadcast Requests for this Event'}
                </h4>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Запитвания, изпратени към доставчици на съответните услуги.'
                    : 'Customer requests sent out to service providers.'}
                </p>
              </div>
              <button
                className="btn btn-primary rounded-pill px-3 py-1.5 fw-semibold small"
                onClick={() => setIsQuoteOpen(true)}
              >
                {isBg ? '+ Ново запитване' : '+ New Request'}
              </button>
            </div>

            <div className="row g-3">
              {requests.length === 0 ? (
                <div className="col-12 py-4 text-center text-muted">
                  {isBg ? 'Няма активни запитвания за това събитие.' : 'No broadcast requests for this event yet.'}
                </div>
              ) : (
                requests.map((r) => (
                  <div className="col-12" key={r.id}>
                    <div className="p-3.5 bg-light rounded-3 border d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge bg-primary rounded-pill px-2.5 py-1">{r.categoryName}</span>
                          <h6 className="fw-bold text-dark mb-0">
                            {isBg ? 'Бюджет:' : 'Budget:'} €{r.budgetMin} – €{r.budgetMax}
                          </h6>
                        </div>
                        <p className="text-secondary small mb-1">{r.requirements}</p>
                        <span className="text-muted small">
                          {isBg
                            ? `Изпратено на ${r.createdAt} · ${r.offersCount} получени оферти`
                            : `Submitted ${r.createdAt} · ${r.offersCount} offers received`}
                        </span>
                      </div>
                      <div className="d-flex gap-2">
                        <Link
                          to="/offers"
                          className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold text-nowrap"
                        >
                          {isBg ? `Виж оферти (${r.offersCount})` : `View Offers (${r.offersCount})`}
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
