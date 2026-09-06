import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BusinessOffer } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { VerifiedBadge } from '../common/VerifiedBadge';
import { useTranslation } from '../../i18n/LanguageContext';

interface CompareOffersModalProps {
  isOpen: boolean;
  onClose: () => void;
  offers: BusinessOffer[];
  onAcceptOffer: (offer: BusinessOffer) => void;
}

export const CompareOffersModal: React.FC<CompareOffersModalProps> = ({
  isOpen,
  onClose,
  offers,
  onAcceptOffer,
}) => {
  const { language } = useTranslation();
  if (!isOpen || offers.length === 0) return null;

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1055 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden"
          >
            <div className="modal-header bg-light border-bottom p-4">
              <div>
                <span className="badge bg-primary text-white rounded-pill px-3 py-1 mb-2">
                  {language === 'bg' ? 'Сравнение на оферти' : 'Side-by-Side Comparison'}
                </span>
                <h4 className="modal-title fw-bold text-dark">
                  {language === 'bg'
                    ? `Сравняване на ${offers.length} оферти за "${offers[0]?.requestEventTitle}"`
                    : `Comparing ${offers.length} Offers for ${offers[0]?.requestEventTitle}`}
                </h4>
                <p className="text-muted small mb-0">
                  {language === 'bg'
                    ? 'Сравнете цени, включени пакети, отзиви и условия за плащане, за да изберете най-добрия специалист.'
                    : 'Analyze price, included deliverables, ratings, and response times to choose your perfect match.'}
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body p-4 overflow-auto">
              <div className="table-responsive">
                <table className="table table-bordered align-middle mb-0" style={{ minWidth: 700 }}>
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '22%' }} className="text-muted text-uppercase small">
                        {language === 'bg' ? 'Критерии' : 'Criteria'}
                      </th>
                      {offers.map((offer) => (
                        <th key={offer.id} style={{ width: `${78 / offers.length}%` }} className="text-center p-3">
                          <img
                            src={offer.businessLogo}
                            alt={offer.businessName}
                            className="rounded-circle shadow-sm object-fit-cover mb-2"
                            style={{ width: 56, height: 56 }}
                          />
                          <h6 className="fw-bold text-dark mb-1">{offer.businessName}</h6>
                          {offer.businessVerified && <VerifiedBadge className="mb-2" />}
                          <div className="mt-1">
                            <RatingStars rating={offer.businessRating} reviewCount={offer.businessReviewCount} size="sm" />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Price */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle">
                        <i className="bi bi-currency-euro text-success me-2"></i>
                        {language === 'bg' ? 'Крайна цена' : 'Total Price'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center">
                          <span className="fs-4 fw-extrabold text-primary">€{offer.price}</span>
                          <span className="d-block text-muted small">
                            {language === 'bg' ? 'Фиксирана оферта' : 'Fixed Quote'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Coverage Duration */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle">
                        <i className="bi bi-clock text-primary me-2"></i>
                        {language === 'bg' ? 'Времетраене' : 'Coverage Duration'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center fw-semibold">
                          {language === 'bg' ? `${offer.durationHours} часа заетост` : `${offer.durationHours} Hours Coverage`}
                        </td>
                      ))}
                    </tr>

                    {/* Response Time */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle">
                        <i className="bi bi-lightning-charge text-warning me-2"></i>
                        {language === 'bg' ? 'Ср. време за отговор' : 'Avg. Response Time'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center text-muted small">
                          ~{offer.responseTimeMin} {language === 'bg' ? 'минути' : 'minutes'}
                        </td>
                      ))}
                    </tr>

                    {/* Included Deliverables */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle align-top">
                        <i className="bi bi-check2-all text-success me-2"></i>
                        {language === 'bg' ? 'Включени услуги' : 'Included Services'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="align-top p-3">
                          <ul className="list-unstyled mb-0 small d-flex flex-column gap-1.5">
                            {offer.includedServices.map((srv, idx) => (
                              <li key={idx} className="d-flex align-items-start gap-1.5 text-secondary">
                                <i className="bi bi-check-circle-fill text-success mt-0.5" style={{ fontSize: '0.85rem' }}></i>
                                <span>{srv}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>

                    {/* Extras */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle">
                        <i className="bi bi-gift text-danger me-2"></i>
                        {language === 'bg' ? 'Безплатни бонуси' : 'Complimentary Extras'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center small text-secondary">
                          {offer.extras || (language === 'bg' ? 'Няма посочени' : 'None specified')}
                        </td>
                      ))}
                    </tr>

                    {/* Payment Terms */}
                    <tr>
                      <td className="fw-bold text-dark bg-light-subtle">
                        <i className="bi bi-credit-card text-info me-2"></i>
                        {language === 'bg' ? 'Условия за плащане' : 'Payment Terms'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center small text-muted">
                          {offer.paymentTerms}
                        </td>
                      ))}
                    </tr>

                    {/* Action Button */}
                    <tr className="table-light">
                      <td className="fw-bold text-dark bg-light-subtle">
                        {language === 'bg' ? 'Избор на оферта' : 'Select Winner'}
                      </td>
                      {offers.map((offer) => (
                        <td key={offer.id} className="text-center p-3">
                          {offer.status === 'Accepted' ? (
                            <span className="badge bg-success py-2 px-3 rounded-pill">
                              <i className="bi bi-check2 me-1"></i>
                              {language === 'bg' ? 'Вече е резервиран' : 'Already Booked'}
                            </span>
                          ) : (
                            <button
                              className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm"
                              onClick={() => {
                                onAcceptOffer(offer);
                                onClose();
                              }}
                            >
                              {language === 'bg'
                                ? `Приеми и резервирай (€${Math.round(offer.price * 0.2)} капаро)`
                                : `Accept & Book (€${Math.round(offer.price * 0.2)} Deposit)`}
                            </button>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="modal-footer bg-light p-3">
              <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={onClose}>
                {language === 'bg' ? 'Затвори сравнението' : 'Close Comparison'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
