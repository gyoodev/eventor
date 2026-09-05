import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { CustomerRequest } from '../../types';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';

export const CustomerRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<CustomerRequest[]>(storage.getRequests());
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setRequests(storage.getRequests());
    });
  }, []);

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <RequestQuoteModal isOpen={isQuoteOpen} onClose={() => setIsQuoteOpen(false)} />

      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">My Broadcast Requests</h1>
            <p className="text-muted small mb-0">
              Inquiries sent to local vendors. Matching professionals respond with custom offers.
            </p>
          </div>

          <button
            className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2"
            onClick={() => setIsQuoteOpen(true)}
          >
            <i className="bi bi-plus-lg"></i>
            <span>New Request</span>
          </button>
        </div>

        <div className="row g-4">
          {requests.map((r) => (
            <div className="col-lg-6 col-12" key={r.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <span className="badge bg-primary rounded-pill px-2.5 py-1 mb-2">
                      {r.categoryName}
                    </span>
                    <h5 className="fw-bold text-dark mb-1">{r.eventTitle}</h5>
                    <div className="d-flex align-items-center gap-2 text-muted small">
                      <span><i className="bi bi-geo-alt-fill text-danger me-1"></i>{r.city}</span>
                      <span>·</span>
                      <span><i className="bi bi-calendar3 text-primary me-1"></i>{r.date}</span>
                      <span>·</span>
                      <span>{r.guestCount} guests</span>
                    </div>
                  </div>

                  <span className="badge bg-light text-dark border px-3 py-1.5 rounded-pill fw-semibold">
                    {r.status}
                  </span>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border small">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Target Budget:</span>
                    <span className="fw-bold text-dark">€{r.budgetMin} – €{r.budgetMax}</span>
                  </div>
                  <span className="text-muted d-block mt-2">Requirements:</span>
                  <p className="text-secondary mb-0">{r.requirements}</p>
                </div>

                <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                  <span className="text-muted small">
                    <i className="bi bi-tag-fill text-primary me-1"></i>
                    <strong>{r.offersCount}</strong> offers received
                  </span>

                  <Link to="/offers" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold">
                    View Offers →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
