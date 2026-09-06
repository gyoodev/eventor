import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { CustomerRequest } from '../../types';
import { SendOfferModal } from '../../components/business/SendOfferModal';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessLeadsPage: React.FC = () => {
  const { language } = useTranslation();
  const [requests, setRequests] = useState<CustomerRequest[]>(storage.getRequests());
  const [selectedLead, setSelectedLead] = useState<CustomerRequest | null>(null);

  useEffect(() => {
    return storage.subscribe(() => {
      setRequests(storage.getRequests());
    });
  }, []);

  const isBg = language === 'bg';

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? 'Квалифицирани клиентски запитвания' : 'Qualified Customer Leads'}
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Съвпадащи запитвания от клиенти според вашата категория, локация и свободни дати.'
                : 'Matched customer requests based on your service category, location, and date availability.'}
            </p>
          </div>
        </div>

        <div className="row g-4">
          {requests.map((req) => (
            <div className="col-12" key={req.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className="match-score-badge">94% {isBg ? 'Съвпадение' : 'Match'}</span>
                      <span className="badge bg-primary rounded-pill px-2.5 py-1">{req.categoryName}</span>
                      <h4 className="fw-bold text-dark mb-0">{req.eventTitle}</h4>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-3 text-muted small my-2">
                      <span><i className="bi bi-geo-alt-fill text-danger me-1"></i>{req.city}</span>
                      <span>·</span>
                      <span><i className="bi bi-calendar-event text-primary me-1"></i>{req.date}</span>
                      <span>·</span>
                      <span><i className="bi bi-people-fill text-info me-1"></i>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                      <span>·</span>
                      <span className="fw-bold text-success">
                        <i className="bi bi-wallet2 me-1"></i>{isBg ? 'Бюджет:' : 'Budget:'} €{req.budgetMin} – €{req.budgetMax}
                      </span>
                    </div>

                    <div className="p-3 bg-light rounded-3 border small mb-2" style={{ maxWidth: 850 }}>
                      <span className="fw-bold text-dark d-block mb-1">
                        {isBg ? 'Изисквания на клиента:' : 'Client Requirements:'}
                      </span>
                      <p className="text-secondary mb-0">{req.requirements}</p>
                    </div>

                    <div className="text-muted small">
                      {isBg ? 'Публикувано от' : 'Posted by'} <strong>{req.customerName}</strong> · {isBg ? 'Контакт:' : 'Contact:'} {req.customerEmail}
                    </div>
                  </div>

                  <div className="text-lg-end w-100 w-lg-auto">
                    <button
                      className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2 text-nowrap"
                      onClick={() => setSelectedLead(req)}
                    >
                      <i className="bi bi-lightning-charge-fill"></i>
                      <span>{isBg ? 'Бърза оферта (до 1 мин)' : 'Send Quick Offer (60s)'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
