import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { EventType, CustomerEvent } from '../../types';
import { CATEGORIES } from '../../services/mockData';

interface EventWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EventWizardModal: React.FC<EventWizardModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = storage.getCurrentUser();

  // Wizard state
  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [title, setTitle] = useState("My Dream Celebration");
  const [date, setDate] = useState('2027-06-18');
  const [time, setTime] = useState('16:00');
  const [city, setCity] = useState('Sofia');
  const [venueName, setVenueName] = useState('');
  const [guestCount, setGuestCount] = useState(100);
  const [budget, setBudget] = useState(8000);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Photography',
    'Venues',
    'DJs & Music',
    'Catering',
  ]);
  const [requirements, setRequirements] = useState('');

  if (!isOpen) return null;

  const totalSteps = 7;
  const progressPercent = Math.round((step / totalSteps) * 100);

  const toggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const handleFinish = () => {
    const newEvent: CustomerEvent = {
      id: `event-${Date.now()}`,
      customerId: currentUser ? currentUser.id : 'user-guest',
      title: title || `${eventType} in ${city}`,
      eventType,
      date,
      time,
      city,
      venueName: venueName || undefined,
      guestCount,
      budget,
      notes: requirements,
      progressPercent: 25,
      tasks: [
        { id: `t1-${Date.now()}`, title: 'Confirm event venue contract', category: 'Venue', completed: false },
        { id: `t2-${Date.now()}`, title: 'Hire lead photographer', category: 'Photography', completed: false },
        { id: `t3-${Date.now()}`, title: 'Choose catering menu & tastings', category: 'Catering', completed: false },
        { id: `t4-${Date.now()}`, title: 'Book DJ or live band', category: 'Music', completed: false },
        { id: `t5-${Date.now()}`, title: 'Send invitations to guests', category: 'Invitations', completed: false },
      ],
      budgets: [
        { id: `b1-${Date.now()}`, category: 'Venue', allocated: Math.round(budget * 0.35), spent: 0 },
        { id: `b2-${Date.now()}`, category: 'Catering', allocated: Math.round(budget * 0.25), spent: 0 },
        { id: `b3-${Date.now()}`, category: 'Photography', allocated: Math.round(budget * 0.15), spent: 0 },
        { id: `b4-${Date.now()}`, category: 'Music & DJ', allocated: Math.round(budget * 0.1), spent: 0 },
        { id: `b5-${Date.now()}`, category: 'Decoration & Cake', allocated: Math.round(budget * 0.15), spent: 0 },
      ],
      timeline: [
        { id: `tl1-${Date.now()}`, time: '15:00', title: 'Guest Arrival', description: 'Welcome drinks & music' },
        { id: `tl2-${Date.now()}`, time: '16:00', title: 'Main Ceremony / Event Start', description: 'Official rituals' },
        { id: `tl3-${Date.now()}`, time: '18:30', title: 'Dinner & Toasts', description: 'Gourmet banquet served' },
        { id: `tl4-${Date.now()}`, time: '21:00', title: 'Party & Celebration', description: 'Dance floor open' },
      ],
    };

    storage.saveEvent(newEvent);
    showToast(`Event "${newEvent.title}" created successfully!`, 'success');
    onClose();
    navigate(`/events/${newEvent.id}`);
  };

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1055 }}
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
            className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden"
          >
            {/* Header with Progress Bar */}
            <div className="modal-header bg-light border-bottom p-4 d-flex flex-column align-items-stretch">
              <div className="d-flex justify-content-between align-items-center w-100 mb-2">
                <span className="badge bg-primary rounded-pill px-3 py-1 fw-bold">
                  Step {step} of {totalSteps}
                </span>
                <span className="small text-muted fw-semibold">{progressPercent}% Completed</span>
                <button type="button" className="btn-close" onClick={onClose}></button>
              </div>

              {/* Progress bar */}
              <div className="progress" style={{ height: '6px' }}>
                <div
                  className="progress-bar bg-primary"
                  role="progressbar"
                  style={{ width: `${progressPercent}%`, transition: 'width 0.3s ease' }}
                ></div>
              </div>
            </div>

            {/* Step Body */}
            <div className="modal-body p-4 p-md-5" style={{ minHeight: '380px' }}>
              {/* Step 1: Event Type */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">What kind of event are you planning?</h3>
                  <p className="text-muted mb-4">Choose an event category to receive customized tasks and service recommendations.</p>

                  <div className="row g-3">
                    {[
                      { type: 'Wedding', icon: 'bi-heart-fill', desc: 'Civil ritual, church ceremony & reception' },
                      { type: 'Birthday', icon: 'bi-balloon-heart-fill', desc: 'Milestones, kids parties & jubilees' },
                      { type: 'Corporate Event', icon: 'bi-building-fill', desc: 'Galas, product launches & conferences' },
                      { type: 'Party', icon: 'bi-music-note-beamed', desc: 'Cocktails, private gigs & festivals' },
                      { type: 'Baptism', icon: 'bi-droplet-half', desc: 'Family celebration & christenings' },
                      { type: 'Anniversary', icon: 'bi-gem', desc: 'Golden jubilees & silver milestones' },
                    ].map((item) => (
                      <div className="col-md-6 col-12" key={item.type}>
                        <div
                          className={`p-3 rounded-4 border text-start cursor-pointer transition-all ${
                            eventType === item.type
                              ? 'border-primary bg-primary bg-opacity-10 shadow-sm'
                              : 'border-light bg-light hover-shadow'
                          }`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            setEventType(item.type as EventType);
                            setTitle(`${item.type} Celebration`);
                          }}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className={`rounded-circle p-3 d-flex align-items-center justify-content-center ${
                                eventType === item.type ? 'bg-primary text-white' : 'bg-white text-primary'
                              }`}
                              style={{ width: 44, height: 44 }}
                            >
                              <i className={`bi ${item.icon} fs-5`}></i>
                            </div>
                            <div>
                              <div className="fw-bold text-dark">{item.type}</div>
                              <div className="text-muted small" style={{ fontSize: '0.8rem' }}>{item.desc}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Date & Time */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">When is your event taking place?</h3>
                  <p className="text-muted mb-4">Set your expected target date and starting time.</p>

                  <div className="row g-3">
                    <div className="col-md-12">
                      <label className="form-label fw-bold small text-muted">Event Title / Nickname</label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-3"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Maria & Georgi's Wedding"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">Event Date</label>
                      <input
                        type="date"
                        className="form-control form-control-lg rounded-3"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">Start Time</label>
                      <input
                        type="time"
                        className="form-control form-control-lg rounded-3"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Location */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">Where will the celebration be hosted?</h3>
                  <p className="text-muted mb-4">Select the primary city and optional venue if already known.</p>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">City / Region</label>
                      <select
                        className="form-select form-select-lg rounded-3"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      >
                        <option value="Sofia">Sofia</option>
                        <option value="Plovdiv">Plovdiv</option>
                        <option value="Varna">Varna</option>
                        <option value="Burgas">Burgas</option>
                        <option value="Ruse">Ruse</option>
                        <option value="Veliko Tarnovo">Veliko Tarnovo</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">Venue Name (Optional)</label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-3"
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                        placeholder="e.g. Grand Vitosha Estate or Still searching"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Guest Count */}
              {step === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">How many guests are you expecting?</h3>
                  <p className="text-muted mb-4">This helps venues and caterers provide accurate capacity recommendations.</p>

                  <div className="d-flex flex-column align-items-center py-4">
                    <div className="display-3 fw-extrabold text-primary mb-2">{guestCount}</div>
                    <span className="text-muted fw-semibold mb-4">Invited Guests</span>

                    <input
                      type="range"
                      className="form-range w-75"
                      min="10"
                      max="500"
                      step="5"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />

                    <div className="d-flex justify-content-between w-75 text-muted small mt-2">
                      <span>Intimate (10–30)</span>
                      <span>Medium (50–150)</span>
                      <span>Grand (200+)</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Budget */}
              {step === 5 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">What is your estimated total budget?</h3>
                  <p className="text-muted mb-4">We will generate an automated budget breakdown to keep spending on track.</p>

                  <div className="d-flex flex-column align-items-center py-4">
                    <div className="display-4 fw-extrabold text-success mb-2">€{budget.toLocaleString()}</div>
                    <span className="text-muted fw-semibold mb-4">Total Estimated Budget</span>

                    <input
                      type="range"
                      className="form-range w-75"
                      min="1000"
                      max="30000"
                      step="500"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                    />

                    <div className="d-flex justify-content-between w-75 text-muted small mt-2">
                      <span>€1,000</span>
                      <span>€10,000</span>
                      <span>€30,000+</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 6: Services Needed */}
              {step === 6 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">Which services will you need?</h3>
                  <p className="text-muted mb-3">Select the professional categories you wish to source.</p>

                  <div className="row g-2" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {CATEGORIES.map((c) => {
                      const selected = selectedServices.includes(c.name);
                      return (
                        <div className="col-md-4 col-6" key={c.id}>
                          <div
                            className={`p-2.5 rounded-3 border d-flex align-items-center gap-2 cursor-pointer transition-all ${
                              selected ? 'bg-primary text-white border-primary' : 'bg-light text-dark border-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => toggleService(c.name)}
                          >
                            <i className={`bi ${c.icon}`}></i>
                            <span className="small fw-semibold text-truncate">{c.name}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 7: Requirements */}
              {step === 7 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">Any special vision or requirements?</h3>
                  <p className="text-muted mb-3">Share notes about theme, music style, color palette, or special traditions.</p>

                  <textarea
                    className="form-control rounded-3"
                    rows={6}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="e.g. Modern romantic style, outdoor ceremony with acoustic violin, cocktail bar with signature cocktails..."
                  ></textarea>
                </motion.div>
              )}
            </div>

            {/* Footer Navigation Buttons */}
            <div className="modal-footer bg-light border-top p-3 d-flex justify-content-between">
              {step > 1 ? (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => setStep(step - 1)}
                >
                  Back
                </button>
              ) : (
                <div></div>
              )}

              {step < totalSteps ? (
                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4 shadow-sm"
                  onClick={() => setStep(step + 1)}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-success rounded-pill px-4 shadow-sm fw-bold"
                  onClick={handleFinish}
                >
                  <i className="bi bi-check-lg me-1"></i> Create My Event Workspace
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
