import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { BusinessOffer } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessOffersPage: React.FC = () => {
  const { language } = useTranslation();
  const [offers, setOffers] = useState<BusinessOffer[]>(storage.getOffers());

  useEffect(() => {
    return storage.subscribe(() => {
      setOffers(storage.getOffers());
    });
  }, []);

  const isBg = language === 'bg';

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-extrabold text-dark fs-2 mb-1">
            {isBg ? 'Изпратени оферти и предложения' : 'Sent Proposals & Offers'}
          </h1>
          <p className="text-muted small mb-0">
            {isBg
              ? 'Проследявайте статуса на предложенията и отговорите от клиенти.'
              : 'Track proposal statuses and customer acceptance.'}
          </p>
        </div>

        <div className="row g-4">
          {offers.map((off) => (
            <div className="col-lg-6 col-12" key={off.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="fw-bold text-dark mb-1">{off.requestEventTitle}</h5>
                    <div className="d-flex align-items-center gap-2 text-muted small">
                      <span>{off.requestCity}</span>
                      <span>·</span>
                      <span>{off.requestDate}</span>
                      <span>·</span>
                      <span>{off.durationHours}{isBg ? 'ч покритие' : 'h coverage'}</span>
                    </div>
                  </div>

                  <span className={`badge rounded-pill px-3 py-1.5 fw-bold ${
                    off.status === 'Accepted' ? 'bg-success' : 'bg-warning text-dark'
                  }`}>
                    {isBg ? (off.status === 'Accepted' ? 'Приета' : 'Изпратена') : off.status}
                  </span>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border small">
                  <div className="d-flex justify-content-between fw-bold text-dark mb-2">
                    <span>{isBg ? 'Оферирана цена' : 'Quoted Price'}</span>
                    <span className="text-primary fs-5">€{off.price}</span>
                  </div>
                  <p className="text-secondary mb-2">{off.description}</p>
                  <ul className="list-unstyled mb-0 text-secondary d-flex flex-column gap-1">
                    {off.includedServices.map((s, idx) => (
                      <li key={idx} className="d-flex align-items-center gap-2">
                        <i className="bi bi-check2 text-success fw-bold"></i>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-2 text-muted small d-flex justify-content-between align-items-center border-top">
                  <span>{isBg ? 'Изпратена на' : 'Sent on'} {off.createdAt}</span>
                  <span>{isBg ? 'Валидна до' : 'Valid until'} {off.validUntil}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
