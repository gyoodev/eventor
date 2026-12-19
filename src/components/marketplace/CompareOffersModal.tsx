import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BusinessOffer } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { VerifiedBadge } from '../common/VerifiedBadge';
import { useTranslation } from '../../i18n/LanguageContext';
import { X, CheckCircle2, Clock, Zap, Gift, CreditCard, Check, Sparkles, Euro } from 'lucide-react';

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
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl my-auto bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 md:p-8 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white flex items-start justify-between relative overflow-hidden">
            <div className="ep-hero-grid ep-hero-grid-dark" />
            <div className="ep-aurora top-0 right-0 w-80 h-80 bg-indigo-400/30" />
            <div className="ep-flow-line absolute bottom-0 inset-x-0" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-bold tracking-wide uppercase mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {language === 'bg' ? 'Сравнение на оферти' : 'Side-by-Side Comparison'}
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                {language === 'bg'
                  ? `Сравняване на ${offers.length} оферти за "${offers[0]?.requestEventTitle}"`
                  : `Comparing ${offers.length} Offers for "${offers[0]?.requestEventTitle}"`}
              </h3>
              <p className="text-slate-300 text-sm mt-1 max-w-2xl leading-relaxed">
                {language === 'bg'
                  ? 'Сравнете детайлно цени, покритие, включени услуги и гаранции, за да изберете най-добрия партньор за Вашето събитие.'
                  : 'Analyze total pricing, service hours, deliverables, and payment terms side-by-side to book your verified expert.'}
              </p>
            </div>

            <button
              type="button"
              className="relative z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Comparison Table */}
          <div className="p-6 overflow-x-auto">
            <div className="min-w-[700px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="p-4 w-1/4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {language === 'bg' ? 'Критерии' : 'Criteria'}
                    </th>
                    {offers.map((offer) => (
                      <th
                        key={offer.id}
                        className="p-4 text-center bg-slate-50/70 rounded-2xl transition-all hover:bg-cyan-50/40"
                      >
                        <div className="flex flex-col items-center">
                          <img
                            src={offer.businessLogo}
                            alt={offer.businessName}
                            className="w-14 h-14 rounded-2xl shadow-md object-cover ring-2 ring-white mb-2.5"
                          />
                          <h4 className="font-extrabold text-slate-900 text-base mb-1">{offer.businessName}</h4>
                          {offer.businessVerified && <VerifiedBadge className="mb-2" />}
                          <RatingStars rating={offer.businessRating} reviewCount={offer.businessReviewCount} size="sm" />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {/* Total Price */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                          €
                        </div>
                        <span>{language === 'bg' ? 'Крайна цена' : 'Total Price'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center">
                        <span className="text-2xl font-black text-cyan-700">€{offer.price}</span>
                        <span className="block text-xs font-medium text-slate-400 mt-0.5">
                          {language === 'bg' ? 'Фиксирана крайна оферта' : 'Fixed Total Quote'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Coverage Duration */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </div>
                        <span>{language === 'bg' ? 'Времетраене' : 'Coverage Duration'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center font-semibold text-slate-800">
                        {language === 'bg' ? `${offer.durationHours} часа заетост` : `${offer.durationHours} Hours Coverage`}
                      </td>
                    ))}
                  </tr>

                  {/* Avg Response Time */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                          <Zap className="w-4 h-4" />
                        </div>
                        <span>{language === 'bg' ? 'Ср. време за отговор' : 'Avg. Response Time'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center text-slate-500 font-medium">
                        ~{offer.responseTimeMin} {language === 'bg' ? 'минути' : 'minutes'}
                      </td>
                    ))}
                  </tr>

                  {/* Included Services */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50 align-top">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span>{language === 'bg' ? 'Включени услуги' : 'Included Services'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 align-top">
                        <ul className="space-y-2">
                          {offer.includedServices.map((srv, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                              <span>{srv}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Extras */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                          <Gift className="w-4 h-4" />
                        </div>
                        <span>{language === 'bg' ? 'Безплатни бонуси' : 'Complimentary Extras'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center text-xs text-slate-600 font-medium">
                        {offer.extras || (language === 'bg' ? 'Няма посочени' : 'None specified')}
                      </td>
                    ))}
                  </tr>

                  {/* Payment Terms */}
                  <tr>
                    <td className="p-4 font-bold text-slate-700 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <span>{language === 'bg' ? 'Условия за плащане' : 'Payment Terms'}</span>
                      </div>
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center text-xs text-slate-500">
                        {offer.paymentTerms}
                      </td>
                    ))}
                  </tr>

                  {/* Action row */}
                  <tr className="bg-slate-50/70">
                    <td className="p-4 font-bold text-slate-900">
                      {language === 'bg' ? 'Избор на оферта' : 'Select Winner'}
                    </td>
                    {offers.map((offer) => (
                      <td key={offer.id} className="p-4 text-center">
                        {offer.status === 'Accepted' ? (
                          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 text-white font-bold text-xs shadow-sm">
                            <Check className="w-4 h-4" />
                            {language === 'bg' ? 'Вече е резервиран' : 'Already Booked'}
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary-modern text-xs w-full py-2.5"
                            onClick={() => {
                              onAcceptOffer(offer);
                              onClose();
                            }}
                          >
                            {language === 'bg'
                              ? `Приеми (€${Math.round(offer.price * 0.2)} капаро)`
                              : `Accept (€${Math.round(offer.price * 0.2)} Deposit)`}
                          </button>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              className="btn-secondary-modern text-xs"
              onClick={onClose}
            >
              {language === 'bg' ? 'Затвори сравнението' : 'Close Comparison'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
