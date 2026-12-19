import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Tag,
  Columns,
  CheckCircle2,
  Clock,
  Gift,
  ShieldCheck,
  Check,
  Zap,
  ArrowRight,
  Inbox,
} from 'lucide-react';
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
      if (result && result.status !== 'COMPLETED') storage.acceptOffer(selectedOfferForCheckout.id, {
        paypalTransactionId: result.captureId || result.transactionId,
        paypalOrderId: result.orderId,
        paypalCaptureId: result.captureId,
        purchaseDescription: result.purchaseDescription,
        depositAmount: result.depositAmount,
        grossAmount: result.grossAmount ?? result.depositAmount,
        platformFee: result.platformFee,
        netAmount: result.netAmount ?? (result.depositAmount - (result.platformFee ?? 0)),
        paymentMethod: result.paymentMethod,
        fundingSource: result.fundingSource,
        isDemo: result.isDemo,
      });
      showToast(
        result.isDemo
          ? (language === 'bg'
              ? `Демо плащането е симулирано. Резервацията с ${selectedOfferForCheckout.businessName} е записана с чакащо капаро.`
              : `Demo payment simulated. Booking with ${selectedOfferForCheckout.businessName} was saved with a pending deposit.`)
          : result.paymentMethod === 'CASH'
            ? (language === 'bg'
                ? `Резервацията с плащане в брой с ${selectedOfferForCheckout.businessName} е потвърдена!`
                : `Cash reservation with ${selectedOfferForCheckout.businessName} confirmed!`)
            : (language === 'bg'
                ? `PayPal капарото с ${selectedOfferForCheckout.businessName} е потвърдено!`
                : `PayPal Deposit confirmed with ${selectedOfferForCheckout.businessName}!`),
        result.isDemo ? 'info' : 'success'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <CompareOffersModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        offers={offers}
        onAcceptOffer={handleAccept}
      />

      {selectedOfferForCheckout && (
        <PayPalCheckoutModal
          isOpen={!!selectedOfferForCheckout}
          onClose={() => setSelectedOfferForCheckout(null)}
          offer={selectedOfferForCheckout}
          onSuccess={handlePaymentSuccess}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Section */}
        <div className="ep-panel-heading flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-2">
              <Tag className="w-3.5 h-3.5 text-cyan-600" />
              <span>{language === 'bg' ? 'Получени Ценови Предложения' : 'Received Offers'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {language === 'bg' ? 'Оферти от Изпълнители' : 'Custom Proposals & Quotes'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {language === 'bg'
                ? 'Прегледайте индивидуални предложения, сравнете услугите и резервирайте с капаро.'
                : 'Review custom proposals, compare inclusions side-by-side, and confirm bookings.'}
            </p>
          </div>

          {offers.length > 1 && (
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200 cursor-pointer"
              onClick={() => setIsCompareOpen(true)}
            >
              <Columns className="w-4 h-4" />
              <span>
                {language === 'bg'
                  ? `Сравни офертите (${offers.length})`
                  : `Compare Side-by-Side (${offers.length})`}
              </span>
            </button>
          )}
        </div>

        {/* Offers Grid */}
        {offers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {language === 'bg' ? 'Все още нямате получени оферти' : 'No Vendor Offers Yet'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              {language === 'bg'
                ? 'След като публикувате запитване за събитие, проверени изпълнители ще ви изпратят персонализирани оферти.'
                : 'Once you submit a request, verified event pros will send custom pricing and packages.'}
            </p>
            <Link
              to="/requests"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-cyan-600 hover:bg-cyan-700 transition"
            >
              <span>{language === 'bg' ? 'Към моите запитвания' : 'Go to Requests'}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-slate-300 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={offer.businessLogo}
                        alt=""
                        className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white shadow-xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-black text-slate-900">{offer.businessName}</h3>
                          {offer.businessVerified && <VerifiedBadge />}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                          <span className="font-bold text-cyan-700">{offer.requestCategory} · {offer.requestCity} · {offer.requestDate}</span>
                          <span>·</span>
                          <RatingStars
                            rating={offer.businessRating}
                            reviewCount={offer.businessReviewCount}
                            size="sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-900 block">€{offer.price}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">
                        {offer.durationHours} {language === 'bg' ? 'часа' : 'hours'}
                      </span>
                    </div>
                  </div>

                  {/* Proposal Pitch */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-3 text-xs">
                    <p className="text-slate-700 font-medium leading-relaxed">{offer.description}</p>

                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        {language === 'bg' ? 'Включено в пакета:' : 'Included In Proposal:'}
                      </span>
                      <div className="space-y-1">
                        {offer.includedServices.map((s, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-slate-700 font-semibold">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{s}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {offer.extras && (
                      <div className="flex items-center gap-1.5 text-cyan-800 font-bold bg-cyan-50 p-2 rounded-xl border border-cyan-200/60">
                        <Gift className="w-4 h-4 text-cyan-600 shrink-0" />
                        <span>{language === 'bg' ? 'Допълнително:' : 'Extras:'} {offer.extras}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {language === 'bg' ? `Валидна до: ${offer.validUntil}` : `Valid until: ${offer.validUntil}`}
                  </span>

                  <div>
                    {offer.status === 'Accepted' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'bg' ? 'Потвърдена' : 'Confirmed'}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAccept(offer)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{language === 'bg' ? 'Приеми с 20% капаро' : 'Accept & Book'}</span>
                      </button>
                    )}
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
