import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { BusinessOffer } from '../../types';
import { RatingStars } from '../../components/common/RatingStars';
import { VerifiedBadge } from '../../components/common/VerifiedBadge';
import { CompareOffersModal } from '../../components/marketplace/CompareOffersModal';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const CustomerOffersPage: React.FC = () => {
  const { language } = useTranslation();
  const [offers, setOffers] = useState<BusinessOffer[]>(storage.getOffers());
  const [selectedOfferForCheckout, setSelectedOfferForCheckout] = useState<BusinessOffer | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setOffers(storage.getOffers());
    });
  }, []);

  const handleAccept = (offer: BusinessOffer) => {
    setSelectedOfferForCheckout(offer);
  };

  const handlePaymentSuccess = (result: PayPalSuccessResult) => {
    if (selectedOfferForCheckout) {
      storage.acceptOffer(selectedOfferForCheckout.id, {
        paypalTransactionId: result.captureId || result.transactionId,
        paypalOrderId: result.orderId,
        paypalCaptureId: result.captureId,
        purchaseDescription: result.purchaseDescription,
        depositAmount: result.depositAmount,
        platformFee: result.platformFee,
        paymentMethod: 'PAYPAL',
      });
      showToast(
        language === 'bg'
          ? `PayPal капарото с ${selectedOfferForCheckout.businessName} е потвърдено!`
          : `PayPal Deposit confirmed with ${selectedOfferForCheckout.businessName}!`,
        'success'
      );
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <CompareOffersModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        offers={offers}
        onAcceptOffer={handleAccept}
      />

      <PayPalCheckoutModal
        isOpen={!!selectedOfferForCheckout}
        onClose={() => setSelectedOfferForCheckout(null)}
        offer={selectedOfferForCheckout}
        onSuccess={handlePaymentSuccess}
      />

      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {language === 'bg' ? 'Получени Оферти от Изпълнители' : 'Received Vendor Offers'}
            </h1>
            <p className="text-muted small mb-0">
              {language === 'bg'
                ? 'Прегледайте индивидуални предложения, сравнете услугите и изберете предпочитан изпълнител.'
                : 'Review custom proposals, compare deliverables, and accept your preferred vendor.'}
            </p>
          </div>

          {offers.length > 1 && (
            <button
              className="btn btn-outline-primary rounded-pill px-4 py-2 fw-bold shadow-xs d-flex align-items-center gap-2"
              onClick={() => setIsCompareOpen(true)}
            >
              <i className="bi bi-columns-gap"></i>
              <span>
                {language === 'bg'
                  ? `Сравни една до друга (${offers.length})`
                  : `Compare Side-by-Side (${offers.length})`}
              </span>
            </button>
          )}
        </div>

        {offers.length === 0 ? (
          <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 520 }}>
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
              style={{ width: 64, height: 64 }}
            >
              <i className="bi bi-tags fs-2"></i>
            </div>
            <h4 className="fw-extrabold text-dark mb-2">
              {language === 'bg' ? 'Все още нямате получени оферти' : 'No Vendor Offers Yet'}
            </h4>
            <p className="text-muted small mb-4">
              {language === 'bg'
                ? 'След като публикувате запитване за събитие, проверени изпълнители ще ви изпратят персонализирани цени и оферти.'
                : 'Once you submit an event request, verified event service professionals will send you personalized proposals with custom pricing.'}
            </p>
            <Link to="/requests" className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs">
              {language === 'bg' ? 'Към моите запитвания' : 'Go to Requests'}
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {offers.map((offer) => (
            <div className="col-lg-6 col-12" key={offer.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={offer.businessLogo}
                      alt={offer.businessName}
                      className="rounded-circle object-fit-cover shadow-xs"
                      style={{ width: 56, height: 56 }}
                    />
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-0.5">
                        <h5 className="fw-bold text-dark mb-0">{offer.businessName}</h5>
                        {offer.businessVerified && <VerifiedBadge />}
                      </div>
                      <div className="d-flex align-items-center gap-2 text-muted small">
                        <span className="fw-semibold text-primary">{offer.requestCategory}</span>
                        <span>·</span>
                        <RatingStars rating={offer.businessRating} reviewCount={offer.businessReviewCount} size="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="text-end">
                    <span className="fs-3 fw-extrabold text-primary">€{offer.price}</span>
                    <span className="d-block text-muted small">
                      {language === 'bg' ? `${offer.durationHours} ч. времетраене` : `${offer.durationHours}h coverage`}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border small">
                  <span className="fw-bold text-dark d-block mb-1">
                    {language === 'bg' ? 'Описание на офертата:' : 'Proposal Pitch:'}
                  </span>
                  <p className="text-secondary mb-2">{offer.description}</p>
                  <span className="fw-bold text-dark d-block mb-1">
                    {language === 'bg' ? 'Включени услуги и пакети:' : 'Included Deliverables:'}
                  </span>
                  <ul className="list-unstyled mb-0 d-flex flex-column gap-1 text-secondary">
                    {offer.includedServices.map((s, idx) => (
                      <li key={idx} className="d-flex align-items-center gap-2">
                        <i className="bi bi-check2 text-success fw-bold"></i>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                  {offer.extras && (
                    <div className="mt-2 text-primary fw-semibold">
                      <i className="bi bi-gift-fill me-1"></i> {language === 'bg' ? 'Бонус:' : 'Bonus:'} {offer.extras}
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                  <span className="text-muted small">
                    {language === 'bg' ? `Валидна до ${offer.validUntil}` : `Valid until ${offer.validUntil}`}
                  </span>

                  <div className="d-flex gap-2">
                    {offer.status === 'Accepted' ? (
                      <span className="badge bg-success rounded-pill px-3 py-2 fw-bold">
                        <i className="bi bi-check2-circle me-1"></i> {language === 'bg' ? 'Потвърдена резервация' : 'Booking Confirmed'}
                      </span>
                    ) : (
                      <button
                        className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm"
                        onClick={() => handleAccept(offer)}
                      >
                        {language === 'bg'
                          ? `Приеми и резервирай (€${Math.round(offer.price * 0.2)} капаро)`
                          : `Accept & Book (€${Math.round(offer.price * 0.2)} Deposit)`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};
