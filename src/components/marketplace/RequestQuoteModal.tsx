import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { Business, EventType } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

interface RequestQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetBusiness?: Business;
  defaultCategory?: string;
}

export const RequestQuoteModal: React.FC<RequestQuoteModalProps> = ({
  isOpen,
  onClose,
  targetBusiness,
  defaultCategory = 'Photography',
}) => {
  const { language } = useTranslation();
  const currentUser = storage.getCurrentUser();
  const activeEvents = storage.getEvents();
  const { showToast } = useToast();

  const [selectedEventId, setSelectedEventId] = useState(activeEvents[0]?.id || '');
  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [eventTitle, setEventTitle] = useState(activeEvents[0]?.title || (language === 'bg' ? 'Сватбата на Мария и Георги' : "Maria & Georgi's Wedding"));
  const [categoryName, setCategoryName] = useState(targetBusiness?.categoryName || defaultCategory);
  const [city, setCity] = useState(targetBusiness?.city || 'Sofia');
  const [date, setDate] = useState('2027-06-18');
  const [guestCount, setGuestCount] = useState(120);
  const [budgetMin, setBudgetMin] = useState(700);
  const [budgetMax, setBudgetMax] = useState(1000);
  const [requirements, setRequirements] = useState(
    language === 'bg'
      ? 'Търсим професионално заснемане на нашия сватбен ден. Интересуваме се от непринудена репортажна фотография, фотосесия за двамата и онлайн галерия за гостите.'
      : 'Seeking professional coverage for our wedding day. Interested in natural candid photography, couple portraits, and a password-protected online gallery for our guests.'
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      storage.addRequest({
        customerId: currentUser?.id || 'guest-user',
        customerName: currentUser?.name || (language === 'bg' ? 'Клиент' : 'Guest Planner'),
        customerEmail: currentUser?.email || 'planner@eventor.com',
        eventId: selectedEventId || undefined,
        eventTitle,
        eventType,
        categoryName,
        city,
        date,
        guestCount,
        budgetMin,
        budgetMax,
        requirements,
      });

      setSubmitting(false);
      showToast(
        language === 'bg'
          ? 'Вашето запитване беше изпратено до подходящи професионалисти!'
          : 'Your quote request has been sent to matching professionals!',
        'success'
      );
      onClose();
    }, 600);
  };

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', zIndex: 1055 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="modal-content border-0 rounded-4 shadow-xl overflow-hidden"
          >
            <div className="modal-header bg-light border-bottom p-4">
              <div>
                <h4 className="modal-title fw-bold text-dark mb-1">
                  {targetBusiness
                    ? (language === 'bg' ? `Запитване за оферта от ${targetBusiness.name}` : `Request Quote from ${targetBusiness.name}`)
                    : (language === 'bg' ? 'Запитване за оферти от професионалисти' : 'Request Offers from Event Professionals')}
                </h4>
                <p className="text-muted small mb-0">
                  {targetBusiness
                    ? (language === 'bg' ? 'Попълнете изискванията си, за да получите индивидуално предложение.' : 'Fill out your requirements to receive a customized proposal.')
                    : (language === 'bg' ? 'Опишете събитието си, за да получите персонализирани оферти и да сравните цени.' : 'Describe your event to receive personalized offers and compare pricing.')}
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                <div className="row g-3">
                  {/* Event Selection or Custom Title */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Изберете събитие' : 'Select Event Workspace'}
                    </label>
                    <select
                      className="form-select rounded-3"
                      value={selectedEventId}
                      onChange={(e) => {
                        setSelectedEventId(e.target.value);
                        const ev = activeEvents.find((x) => x.id === e.target.value);
                        if (ev) {
                          setEventTitle(ev.title);
                          setCity(ev.city);
                          setDate(ev.date);
                          setGuestCount(ev.guestCount);
                          setEventType(ev.eventType);
                        }
                      }}
                    >
                      {activeEvents.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title} ({ev.city})
                        </option>
                      ))}
                      <option value="">{language === 'bg' ? '+ Ново събитие' : '+ New Unlisted Event'}</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Тип събитие' : 'Event Type'}
                    </label>
                    <select
                      className="form-select rounded-3"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                    >
                      <option value="Wedding">{language === 'bg' ? 'Сватба' : 'Wedding'}</option>
                      <option value="Birthday">{language === 'bg' ? 'Рожден ден' : 'Birthday'}</option>
                      <option value="Corporate Event">{language === 'bg' ? 'Корпоративно събитие' : 'Corporate Event'}</option>
                      <option value="Party">{language === 'bg' ? 'Парти' : 'Party'}</option>
                      <option value="Baptism">{language === 'bg' ? 'Кръщене' : 'Baptism'}</option>
                      <option value="Anniversary">{language === 'bg' ? 'Годишнина' : 'Anniversary'}</option>
                      <option value="Conference">{language === 'bg' ? 'Конференция' : 'Conference'}</option>
                      <option value="Other">{language === 'bg' ? 'Друго' : 'Other'}</option>
                    </select>
                  </div>

                  {/* Location & Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Локация / Град' : 'Location / City'}
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
                    </label>
                    <input
                      type="date"
                      className="form-control rounded-3"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  {/* Guests & Budget */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Очаквани гости' : 'Estimated Guests'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      min="1"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Мин. бюджет (€)' : 'Min Budget (€)'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(Number(e.target.value))}
                      min="0"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Макс. бюджет (€)' : 'Max Budget (€)'}
                    </label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(Number(e.target.value))}
                      min={budgetMin}
                    />
                  </div>

                  {/* Requirements description */}
                  <div className="col-12">
                    <label className="form-label fw-semibold small text-muted">
                      {language === 'bg' ? 'Детайлни изисквания и очаквания' : 'Detailed Requirements & Expectations'}
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      rows={4}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder={
                        language === 'bg'
                          ? 'Опишете часовете на ангажираност, стилови предпочитания, специални моменти или специфики на локацията...'
                          : 'Describe hours of coverage, style preferences, special moments, or venue specifics...'
                      }
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-light border-top p-3 d-flex justify-content-between">
                <span className="text-muted small">
                  <i className="bi bi-shield-check text-success me-1"></i>
                  {language === 'bg' ? 'Без обвързване · Безплатни оферти' : 'No obligation · Free quotes'}
                </span>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose}>
                    {language === 'bg' ? 'Отказ' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 shadow-sm"
                    disabled={submitting}
                  >
                    {submitting
                      ? (language === 'bg' ? 'Изпращане...' : 'Submitting...')
                      : (language === 'bg' ? 'Изпрати запитване' : 'Send Request Now')}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
