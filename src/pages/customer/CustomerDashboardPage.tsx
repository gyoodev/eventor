import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { CountdownTimer } from '../../components/events/CountdownTimer';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { RatingStars } from '../../components/common/RatingStars';
import { CustomerEvent, Booking, BusinessOffer } from '../../types';

export const CustomerDashboardPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState(storage.getCurrentUser());
  const [events, setEvents] = useState<CustomerEvent[]>(storage.getEvents());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [offers, setOffers] = useState<BusinessOffer[]>(storage.getOffers());
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setEvents(storage.getEvents());
      setBookings(storage.getBookings());
      setOffers(storage.getOffers());
    });
  }, []);

  const primaryEvent = events[0];

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />

      <div className="container">
        {/* Welcome Banner */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-2 fw-bold">
              Customer Portal
            </span>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              Good morning, {currentUser ? currentUser.name.split(' ')[0] : 'Event Host'} 👋
            </h1>
            <p className="text-muted small mb-0">
              Here is what's happening with your event planning and vendor confirmations.
            </p>
          </div>

          <div className="d-flex gap-2">
            <button
              className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2"
              onClick={() => setIsWizardOpen(true)}
            >
              <i className="bi bi-plus-lg"></i>
              <span>New Event</span>
            </button>
            <Link to="/businesses" className="btn btn-white bg-white border rounded-pill px-3 py-2.5 fw-semibold shadow-xs">
              <i className="bi bi-search me-1"></i> Browse Vendors
            </Link>
          </div>
        </div>

        {primaryEvent ? (
          <div className="row g-4 mb-4">
            {/* Main Event Card */}
            <div className="col-lg-8 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <span className="badge bg-purple-light text-primary rounded-pill px-3 py-1 fw-bold mb-2">
                      YOUR NEXT EVENT
                    </span>
                    <h3 className="fw-extrabold text-dark mb-1">{primaryEvent.title}</h3>
                    <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                      <span><i className="bi bi-calendar3 me-1 text-primary"></i>{primaryEvent.date}</span>
                      <span>·</span>
                      <span><i className="bi bi-geo-alt-fill me-1 text-danger"></i>{primaryEvent.city}</span>
                      <span>·</span>
                      <span><i className="bi bi-people-fill me-1 text-info"></i>{primaryEvent.guestCount} guests</span>
                    </div>
                  </div>

                  <Link
                    to={`/events/${primaryEvent.id}`}
                    className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1.5 fw-bold"
                  >
                    Manage Event Workspace →
                  </Link>
                </div>

                {/* Progress Breakdown */}
                <div className="p-3 bg-light rounded-3 border mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-bold text-dark small">Planning Progress</span>
                    <span className="badge bg-success rounded-pill px-2.5 py-1">
                      {primaryEvent.progressPercent}% Complete
                    </span>
                  </div>
                  <div className="progress mb-3" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-primary"
                      style={{ width: `${primaryEvent.progressPercent}%` }}
                    ></div>
                  </div>

                  {/* Checklist Milestone Indicators */}
                  <div className="row g-2 small">
                    <div className="col-md-4 col-6 text-success d-flex align-items-center gap-1.5 fw-semibold">
                      <i className="bi bi-check-circle-fill"></i>
                      <span>Event created</span>
                    </div>
                    <div className="col-md-4 col-6 text-success d-flex align-items-center gap-1.5 fw-semibold">
                      <i className="bi bi-check-circle-fill"></i>
                      <span>Venue booked</span>
                    </div>
                    <div className="col-md-4 col-6 text-primary d-flex align-items-center gap-1.5 fw-semibold">
                      <i className="bi bi-record-circle-fill"></i>
                      <span>Photographer (Booked)</span>
                    </div>
                    <div className="col-md-4 col-6 text-muted d-flex align-items-center gap-1.5">
                      <i className="bi bi-circle"></i>
                      <span>Catering (Offers in)</span>
                    </div>
                    <div className="col-md-4 col-6 text-muted d-flex align-items-center gap-1.5">
                      <i className="bi bi-circle"></i>
                      <span>DJ & Music (Booked)</span>
                    </div>
                    <div className="col-md-4 col-6 text-muted d-flex align-items-center gap-1.5">
                      <i className="bi bi-circle"></i>
                      <span>Decoration (To-do)</span>
                    </div>
                  </div>
                </div>

                {/* Quick Workspace Tabs Jump */}
                <div className="d-flex flex-wrap gap-2">
                  <Link to={`/events/${primaryEvent.id}?tab=checklist`} className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-secondary">
                    <i className="bi bi-card-checklist text-primary me-1"></i> Checklist ({primaryEvent.tasks.length})
                  </Link>
                  <Link to={`/events/${primaryEvent.id}?tab=budget`} className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-secondary">
                    <i className="bi bi-pie-chart text-success me-1"></i> Budget Tracker (€{primaryEvent.budget})
                  </Link>
                  <Link to={`/events/${primaryEvent.id}?tab=timeline`} className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-secondary">
                    <i className="bi bi-clock-history text-warning me-1"></i> Timeline Schedule
                  </Link>
                  <Link to="/offers" className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-secondary">
                    <i className="bi bi-tag text-info me-1"></i> Received Offers ({offers.length})
                  </Link>
                </div>
              </div>
            </div>

            {/* Countdown Clock Block */}
            <div className="col-lg-4 col-12">
              <CountdownTimer targetDate={primaryEvent.date} title="TIME UNTIL CELEBRATION" />

              {/* Quick Shortcuts */}
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mt-3">
                <h6 className="fw-bold text-dark mb-3">Quick Shortcuts</h6>
                <div className="d-flex flex-column gap-2">
                  <Link to="/requests" className="p-2.5 rounded-3 bg-light text-decoration-none text-dark d-flex align-items-center justify-content-between hover-shadow">
                    <span className="small fw-semibold"><i className="bi bi-send text-primary me-2"></i>My Broadcast Requests</span>
                    <i className="bi bi-chevron-right text-muted small"></i>
                  </Link>
                  <Link to="/offers" className="p-2.5 rounded-3 bg-light text-decoration-none text-dark d-flex align-items-center justify-content-between hover-shadow">
                    <span className="small fw-semibold"><i className="bi bi-tags text-primary me-2"></i>Compare Received Offers</span>
                    <span className="badge bg-primary rounded-pill">{offers.length}</span>
                  </Link>
                  <Link to="/bookings" className="p-2.5 rounded-3 bg-light text-decoration-none text-dark d-flex align-items-center justify-content-between hover-shadow">
                    <span className="small fw-semibold"><i className="bi bi-calendar2-check text-success me-2"></i>Confirmed Bookings</span>
                    <span className="badge bg-success rounded-pill">{bookings.length}</span>
                  </Link>
                  <Link to="/messages" className="p-2.5 rounded-3 bg-light text-decoration-none text-dark d-flex align-items-center justify-content-between hover-shadow">
                    <span className="small fw-semibold"><i className="bi bi-chat-dots text-info me-2"></i>Vendor Chat</span>
                    <i className="bi bi-chevron-right text-muted small"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-4 p-5 text-center border mb-4">
            <h4>No active events yet</h4>
            <p className="text-muted">Create your first celebration workspace to manage budgets, tasks, and offers.</p>
            <button className="btn btn-primary rounded-pill px-4 py-2" onClick={() => setIsWizardOpen(true)}>
              Start Planning
            </button>
          </div>
        )}

        {/* Confirmed Bookings Overview */}
        <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold text-dark mb-0">Confirmed Event Providers ({bookings.length})</h5>
            <Link to="/bookings" className="text-primary text-decoration-none small fw-semibold">
              View All Bookings →
            </Link>
          </div>

          <div className="row g-3">
            {bookings.map((bk) => (
              <div className="col-md-6 col-12" key={bk.id}>
                <div className="p-3 bg-light rounded-3 border d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={bk.businessLogo}
                      alt={bk.businessName}
                      className="rounded-circle object-fit-cover shadow-xs"
                      style={{ width: 46, height: 46 }}
                    />
                    <div>
                      <h6 className="fw-bold text-dark mb-0">{bk.businessName}</h6>
                      <span className="text-muted small d-block">{bk.businessCategory} · {bk.eventDate}</span>
                      <span className="badge bg-success rounded-pill mt-1" style={{ fontSize: '0.65rem' }}>
                        Deposit Paid (€{bk.depositAmount})
                      </span>
                    </div>
                  </div>

                  <div className="text-end">
                    <span className="fw-bold text-dark d-block">€{bk.totalAmount}</span>
                    <Link to="/messages" className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-1 mt-1 small">
                      <i className="bi bi-chat-fill me-1"></i> Chat
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
