import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { Business, EventType } from '../../types';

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
  const currentUser = storage.getCurrentUser();
  const activeEvents = storage.getEvents();
  const { showToast } = useToast();

  const [selectedEventId, setSelectedEventId] = useState(activeEvents[0]?.id || '');
  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [eventTitle, setEventTitle] = useState(activeEvents[0]?.title || "Maria & Georgi's Wedding");
  const [categoryName, setCategoryName] = useState(targetBusiness?.categoryName || defaultCategory);
  const [city, setCity] = useState(targetBusiness?.city || 'Sofia');
  const [date, setDate] = useState('2027-06-18');
  const [guestCount, setGuestCount] = useState(120);
  const [budgetMin, setBudgetMin] = useState(700);
  const [budgetMax, setBudgetMax] = useState(1000);
  const [requirements, setRequirements] = useState(
    'Seeking professional coverage for our wedding day. Interested in natural candid photography, couple portraits, and a password-protected online gallery for our guests.'
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      storage.addRequest({
        customerId: currentUser?.id || 'guest-user',
        customerName: currentUser?.name || 'Guest Planner',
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
      showToast('Your quote request has been sent to matching professionals!', 'success');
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
                  {targetBusiness ? `Request Quote from ${targetBusiness.name}` : 'Request Offers from Event Professionals'}
                </h4>
                <p className="text-muted small mb-0">
                  {targetBusiness
                    ? 'Fill out your requirements to receive a customized proposal.'
                    : 'Describe your event to receive personalized offers and compare pricing.'}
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
                    <label className="form-label fw-semibold small text-muted">Select Event Workspace</label>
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
                      <option value="">+ New Unlisted Event</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">Event Type</label>
                    <select
                      className="form-select rounded-3"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                    >
                      <option value="Wedding">Wedding</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Corporate Event">Corporate Event</option>
                      <option value="Party">Party</option>
                      <option value="Baptism">Baptism</option>
                      <option value="Anniversary">Anniversary</option>
                      <option value="Conference">Conference</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Location & Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">Location / City</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted">Event Date</label>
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
                    <label className="form-label fw-semibold small text-muted">Estimated Guests</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      min="1"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label fw-semibold small text-muted">Min Budget (€)</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(Number(e.target.value))}
                      min="0"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label fw-semibold small text-muted">Max Budget (€)</label>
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
                      Detailed Requirements & Expectations
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      rows={4}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="Describe hours of coverage, style preferences, special moments, or venue specifics..."
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-light border-top p-3 d-flex justify-content-between">
                <span className="text-muted small">
                  <i className="bi bi-shield-check text-success me-1"></i> No obligation · Free quotes
                </span>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 shadow-sm"
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Send Request Now'}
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
