import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { CustomerEvent } from '../../types';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';

export const MyEventsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [events, setEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CustomerEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<CustomerEvent | null>(null);

  // Edit event form state
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editBudget, setEditBudget] = useState(5000);
  const [editGuestCount, setEditGuestCount] = useState(80);
  const [editEventType, setEditEventType] = useState<'Wedding' | 'Birthday' | 'Corporate' | 'Party' | 'Other'>('Wedding');

  useEffect(() => {
    return storage.subscribe(() => {
      setEvents(storage.getEvents());
    });
  }, []);

  const openEditModal = (evt: CustomerEvent) => {
    setEditingEvent(evt);
    setEditTitle(evt.title);
    setEditDate(evt.date);
    setEditCity(evt.city);
    setEditBudget(evt.budget);
    setEditGuestCount(evt.guestCount);
    setEditEventType(evt.eventType as any || 'Wedding');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !editTitle.trim()) return;

    const updated: CustomerEvent = {
      ...editingEvent,
      title: editTitle.trim(),
      date: editDate,
      city: editCity.trim(),
      budget: Number(editBudget) || 0,
      guestCount: Number(editGuestCount) || 0,
      eventType: editEventType,
    };

    storage.saveEvent(updated);
    showToast(
      isBg
        ? `Събитието "${updated.title}" беше обновено успешно!`
        : `Event "${updated.title}" updated successfully!`,
      'success'
    );
    setEditingEvent(null);
  };

  const confirmDeleteEvent = () => {
    if (!deletingEvent) return;
    const title = deletingEvent.title;
    storage.deleteEvent(deletingEvent.id);
    showToast(
      isBg ? `Събитието "${title}" беше изтрито.` : `Event "${title}" has been deleted.`,
      'info'
    );
    setDeletingEvent(null);
  };

  const totalBudget = events.reduce((sum, e) => sum + (e.budget || 0), 0);
  const bookings = storage.getBookings();

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCreated={(newEvent) => {
          setIsWizardOpen(false);
          navigate(`/events/${newEvent.id}`);
        }}
      />

      {/* Delete Confirmation Modal */}
      {deletingEvent && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1075 }}
          onClick={() => setDeletingEvent(null)}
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
                    ? `Сигурни ли сте, че искате да изтриете "${deletingEvent.title}"? Всички данни за бюджета, чеклиста и графика ще бъдат премахнати.`
                    : `Are you sure you want to delete "${deletingEvent.title}"? All budget records, checklists, and timelines will be permanently removed.`}
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setDeletingEvent(null)}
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
      {editingEvent && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', zIndex: 1060 }}
          onClick={() => setEditingEvent(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="modal-header border-0 bg-primary text-white p-4">
                <h5 className="modal-title fw-bold">
                  {isBg ? 'Редактиране на събитие' : 'Edit Event Details'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setEditingEvent(null)}
                ></button>
              </div>

              <form onSubmit={handleSaveEdit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">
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

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Тип събитие' : 'Event Type'}
                      </label>
                      <select
                        className="form-select rounded-3"
                        value={editEventType}
                        onChange={(e) => setEditEventType(e.target.value as any)}
                      >
                        <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                        <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                        <option value="Corporate">{isBg ? 'Корпоративно' : 'Corporate'}</option>
                        <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                        <option value="Other">{isBg ? 'Друго' : 'Other'}</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Град / Област' : 'City / Region'}
                      </label>
                      <CitySelect
                        className="form-select rounded-3"
                        value={editCity}
                        onChange={(val) => setEditCity(val)}
                        language={language}
                        required
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Дата на събитието' : 'Event Date'}
                      </label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Брой гости' : 'Guest Count'}
                      </label>
                      <input
                        type="number"
                        className="form-control rounded-3"
                        value={editGuestCount}
                        onChange={(e) => setEditGuestCount(Number(e.target.value))}
                        min={1}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label small fw-bold text-muted">
                      {isBg ? 'Планиран бюджет (€)' : 'Estimated Budget (€)'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={editBudget}
                      onChange={(e) => setEditBudget(Number(e.target.value))}
                      min={100}
                      step={100}
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 p-4 pt-0">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4"
                    onClick={() => setEditingEvent(null)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold">
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <Link to="/dashboard" className="text-muted text-decoration-none small">
                <i className="bi bi-arrow-left me-1"></i> {isBg ? 'Към Таблото' : 'To Dashboard'}
              </Link>
            </div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? 'Моите Планирани Събития' : 'My Events & Workspaces'}
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Управлявайте всички ваши събития, бюджети, чек-листи и резервирани изпълнители.'
                : 'Manage all your event workspaces, budgets, checklists, and confirmed vendor bookings.'}
            </p>
          </div>

          <button
            className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2"
            onClick={() => setIsWizardOpen(true)}
          >
            <i className="bi bi-plus-lg"></i>
            <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
          </button>
        </div>

        {/* KPIs */}
        <div className="row g-3 mb-4">
          <div className="col-md-3 col-6">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
              <span className="text-muted small fw-semibold d-block mb-1">
                {isBg ? 'Общо събития' : 'Total Events'}
              </span>
              <h3 className="fw-extrabold text-dark mb-0">{events.length}</h3>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
              <span className="text-muted small fw-semibold d-block mb-1">
                {isBg ? 'Общ бюджет' : 'Total Budget'}
              </span>
              <h3 className="fw-extrabold text-primary mb-0">€{totalBudget.toLocaleString()}</h3>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
              <span className="text-muted small fw-semibold d-block mb-1">
                {isBg ? 'Потвърдени договори' : 'Booked Vendors'}
              </span>
              <h3 className="fw-extrabold text-success mb-0">{bookings.length}</h3>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
              <span className="text-muted small fw-semibold d-block mb-1">
                {isBg ? 'Следваща дата' : 'Next Event Date'}
              </span>
              <h5 className="fw-bold text-dark mb-0 text-truncate">
                {events[0]?.date || (isBg ? 'Няма насрочена' : 'None scheduled')}
              </h5>
            </div>
          </div>
        </div>

        {/* Events List */}
        {events.length === 0 ? (
          <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 520 }}>
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
              style={{ width: 64, height: 64 }}
            >
              <i className="bi bi-calendar-heart fs-2"></i>
            </div>
            <h4 className="fw-extrabold text-dark mb-2">
              {isBg ? 'Все още нямате създадени събития' : 'No Events Created Yet'}
            </h4>
            <p className="text-muted small mb-4">
              {isBg
                ? 'Създайте вашето събитие, за да започнете планиране с интелигентен чеклист, калкулатор за бюджета и директни запитвания към изпълнители.'
                : 'Create your event workspace to start planning with automated checklists, budget allocations, and custom vendor proposals.'}
            </p>
            <button
              className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs d-flex align-items-center gap-2 mx-auto"
              onClick={() => setIsWizardOpen(true)}
            >
              <i className="bi bi-plus-lg"></i>
              <span>{isBg ? 'Създай първо събитие' : 'Create First Event'}</span>
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {events.map((evt) => {
              const eventBookings = bookings.filter((b) => b.eventId === evt.id || b.eventTitle === evt.title);
              return (
                <div className="col-lg-6 col-12" key={evt.id}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-2 fw-bold">
                          {evt.eventType}
                        </span>
                        <h4 className="fw-extrabold text-dark mb-1">{evt.title}</h4>
                        <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                          <span>
                            <i className="bi bi-calendar3 text-primary me-1"></i>
                            {evt.date}
                          </span>
                          <span>·</span>
                          <span>
                            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                            {evt.city}
                          </span>
                          <span>·</span>
                          <span>
                            <i className="bi bi-people-fill text-info me-1"></i>
                            {evt.guestCount} {isBg ? 'гости' : 'guests'}
                          </span>
                        </div>
                      </div>

                      <div className="text-end">
                        <span className="fs-4 fw-extrabold text-primary d-block">
                          €{evt.budget.toLocaleString()}
                        </span>
                        <span className="text-muted small">{isBg ? 'бюджет' : 'budget'}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="p-3 bg-light rounded-3 border mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1.5 small">
                        <span className="fw-bold text-dark">{isBg ? 'Напредък по планирането' : 'Planning Progress'}</span>
                        <span className="badge bg-success rounded-pill px-2.5 py-0.5">
                          {evt.progressPercent}% {isBg ? 'завършено' : 'complete'}
                        </span>
                      </div>
                      <div className="progress" style={{ height: 8 }}>
                        <div
                          className="progress-bar bg-success rounded-pill"
                          role="progressbar"
                          style={{ width: `${evt.progressPercent}%` }}
                        ></div>
                      </div>

                      <div className="d-flex justify-content-between text-muted small mt-2 pt-2 border-top">
                        <span>
                          <i className="bi bi-check2-square text-primary me-1"></i>
                          {evt.tasks.filter((t) => t.completed).length} / {evt.tasks.length} {isBg ? 'задачи' : 'tasks'}
                        </span>
                        <span>
                          <i className="bi bi-building-check text-success me-1"></i>
                          {eventBookings.length} {isBg ? 'изпълнители' : 'vendors'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                          onClick={() => openEditModal(evt)}
                        >
                          <i className="bi bi-pencil me-1"></i> {isBg ? 'Редактирай' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm rounded-pill px-3"
                          onClick={() => setDeletingEvent(evt)}
                        >
                          <i className="bi bi-trash me-1"></i> {isBg ? 'Изтрий' : 'Delete'}
                        </button>
                      </div>

                      <Link
                        to={`/event/${evt.id}`}
                        className="btn btn-primary btn-sm rounded-pill px-3.5 py-1.5 fw-bold shadow-xs"
                      >
                        {isBg ? 'Отвори събитие →' : 'Open Workspace →'}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
