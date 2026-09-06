import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { CustomerRequest } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

interface SendOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: CustomerRequest | null;
}

export const SendOfferModal: React.FC<SendOfferModalProps> = ({ isOpen, onClose, request }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const currentUser = storage.getCurrentUser();
  const businesses = storage.getBusinesses();
  const currentBiz = businesses.find((b) => b.id === 'biz-1') || businesses[0];
  const { showToast } = useToast();

  const [price, setPrice] = useState(850);
  const [durationHours, setDurationHours] = useState(8);
  const [description, setDescription] = useState(
    isBg
      ? 'Ще се радваме да заснемем вашата сватба! Нашият екип разполага с пълен набор професионална фототехника и приятелско, непринудено отношение.'
      : 'We would be delighted to photograph your wedding at Grand Vitosha Estate. Our team brings top professional cameras and a warm, candid approach.'
  );
  const [service1, setService1] = useState(isBg ? '8 часа непрекъснато фотозаснемане' : '8 hours continuous photography coverage');
  const [service2, setService2] = useState(isBg ? '500+ обработени кадъра във висока резолюция' : '500+ high-resolution fully edited images');
  const [service3, setService3] = useState(isBg ? 'Безплатна 1-часова предсватбена фотосесия' : 'Complimentary 1-hour pre-wedding session');
  const [service4, setService4] = useState(isBg ? 'Персонална онлайн галерия с пълен достъп' : 'Private online gallery with full download access');
  const [extras, setExtras] = useState(isBg ? 'Включени въздушни кадри с дрон без допълнително заплащане.' : 'Drone aerial portraits included free of charge.');
  const [validUntil, setValidUntil] = useState('2027-05-20');
  const [paymentTerms, setPaymentTerms] = useState(
    isBg
      ? '20% капаро през платформата (PayPal ескроу); останалите 80% през седмицата на събитието.'
      : '20% deposit via platform; remaining 80% on event week.'
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !request) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      const services = [service1, service2, service3, service4].filter((s) => s.trim().length > 0);

      storage.addOffer({
        requestId: request.id,
        requestEventTitle: request.eventTitle,
        requestCity: request.city,
        requestDate: request.date,
        requestCategory: request.categoryName,
        businessId: currentBiz.id,
        businessName: currentBiz.name,
        businessSlug: currentBiz.slug,
        businessLogo: currentBiz.logoImage,
        businessRating: currentBiz.rating,
        businessReviewCount: currentBiz.reviewCount,
        businessVerified: currentBiz.verified,
        responseTimeMin: currentBiz.responseTimeMin,
        price,
        durationHours,
        description,
        includedServices: services,
        extras: extras || undefined,
        validUntil,
        paymentTerms,
      });

      setSubmitting(false);
      showToast(
        isBg
          ? `Офертата за €${price} беше изпратена успешно до ${request.customerName}!`
          : `Offer of €${price} submitted to ${request.customerName}!`,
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
            <div className="modal-header bg-light border-bottom p-4">
              <div>
                <span className="badge bg-success rounded-pill px-3 py-1 mb-2">
                  <i className="bi bi-lightning-charge-fill me-1"></i>{' '}
                  {isBg ? 'Бърза оферта (до 1 мин)' : 'Quick Offer (Under 60s)'}
                </span>
                <h4 className="modal-title fw-bold text-dark">
                  {isBg
                    ? `Изпращане на официална оферта до ${request.customerName}`
                    : `Send Formal Offer to ${request.customerName}`}
                </h4>
                <p className="text-muted small mb-0">
                  {request.eventTitle} · {request.city} · {request.date}
                </p>
              </div>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                {/* Customer Budget Context */}
                <div className="p-3 bg-light rounded-3 mb-4 d-flex align-items-center justify-content-between border">
                  <div>
                    <span className="text-muted small d-block">
                      {isBg ? 'Ориентировъчен бюджет на клиента' : 'Customer Estimated Budget'}
                    </span>
                    <span className="fw-bold text-dark fs-6">
                      €{request.budgetMin} – €{request.budgetMax} ({request.guestCount}{' '}
                      {isBg ? 'гости' : 'guests'})
                    </span>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-primary px-3 py-1.5 rounded-pill">
                      {isBg ? 'Високо съвпадение' : 'High Conversion Match'}
                    </span>
                  </div>
                </div>

                <div className="row g-3">
                  {/* Price & Duration */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Крайна цена на офертата (€)' : 'Total Offer Price (€)'}
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">€</span>
                      <input
                        type="number"
                        className="form-control form-control-lg fw-bold text-primary"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        required
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Продължителност (часове)' : 'Coverage Hours'}
                    </label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control form-control-lg"
                        value={durationHours}
                        onChange={(e) => setDurationHours(Number(e.target.value))}
                        required
                        min="1"
                        max="24"
                      />
                      <span className="input-group-text bg-white">{isBg ? 'часа' : 'hours'}</span>
                    </div>
                  </div>

                  {/* Description message */}
                  <div className="col-12">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Персонално послание и представяне' : 'Proposal Pitch & Note'}
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  {/* Included deliverables checklist */}
                  <div className="col-12">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Включени услуги и резултати' : 'Included Deliverables'}
                    </label>
                    <div className="d-flex flex-column gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3"
                        value={service1}
                        onChange={(e) => setService1(e.target.value)}
                        placeholder={isBg ? 'Услуга / Резултат 1' : 'Deliverable 1'}
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3"
                        value={service2}
                        onChange={(e) => setService2(e.target.value)}
                        placeholder={isBg ? 'Услуга / Резултат 2' : 'Deliverable 2'}
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3"
                        value={service3}
                        onChange={(e) => setService3(e.target.value)}
                        placeholder={isBg ? 'Услуга / Резултат 3' : 'Deliverable 3'}
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3"
                        value={service4}
                        onChange={(e) => setService4(e.target.value)}
                        placeholder={isBg ? 'Услуга / Резултат 4' : 'Deliverable 4'}
                      />
                    </div>
                  </div>

                  {/* Extras */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Безплатен бонус към офертата' : 'Complimentary Extra (Bonus)'}
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={extras}
                      onChange={(e) => setExtras(e.target.value)}
                      placeholder={isBg ? 'напр. Безплатни въздушни кадри с дрон' : 'e.g. Free drone portraits'}
                    />
                  </div>

                  {/* Valid Until */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      {isBg ? 'Офертата е валидна до' : 'Offer Valid Until'}
                    </label>
                    <input
                      type="date"
                      className="form-control rounded-3"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-light border-top p-3 d-flex justify-content-between">
                <span className="text-muted small">
                  {isBg
                    ? 'Клиентът ще получи незабавно push известие и имейл.'
                    : 'Customer will receive instant push notification & email.'}
                </span>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onClose}>
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                    disabled={submitting}
                  >
                    {submitting
                      ? isBg
                        ? 'Изпращане...'
                        : 'Sending...'
                      : isBg
                      ? `Изпрати оферта (€${price})`
                      : `Send Offer (€${price})`}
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
