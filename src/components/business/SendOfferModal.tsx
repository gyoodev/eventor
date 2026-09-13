import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { CustomerRequest } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { X, Sparkles, Send, Loader2, Zap, Clock, Gift, Calendar, CheckCircle2 } from 'lucide-react';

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
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl my-8 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 md:p-8 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white flex items-start justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold tracking-wide uppercase mb-3">
                <Zap className="w-3.5 h-3.5" />
                {isBg ? 'Бърза оферта (до 1 мин)' : 'Quick Offer (Under 60s)'}
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">
                {isBg
                  ? `Изпращане на оферта до ${request.customerName}`
                  : `Send Proposal to ${request.customerName}`}
              </h3>
              <p className="text-slate-300 text-xs md:text-sm mt-1">
                {request.eventTitle} · {request.city} · {request.date}
              </p>
            </div>

            <button
              type="button"
              className="relative z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Customer Budget Context Banner */}
              <div className="p-4 rounded-2xl bg-cyan-50/60 border border-cyan-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">
                    {isBg ? 'Ориентировъчен бюджет на клиента' : 'Customer Estimated Budget'}
                  </span>
                  <span className="text-base font-extrabold text-cyan-900">
                    €{request.budgetMin} – €{request.budgetMax} ({request.guestCount} {isBg ? 'гости' : 'guests'})
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-700 text-xs font-bold border border-cyan-200">
                  {isBg ? 'Високо съвпадение' : 'High Match'}
                </span>
              </div>

              {/* 1-Click Package & Template Preset Selector */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isBg ? '1-Клик Зареждане от шаблон или пакет:' : '1-Click Autofill from Package / Preset:'}</span>
                  </span>
                  <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">
                    {isBg ? 'Спестява време' : 'Instant Autofill'}
                  </span>
                </div>

                <select
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    // Check templates
                    const tmpls = storage.getProposalTemplates(currentBiz.id);
                    const tmpl = tmpls.find((t) => t.id === val);
                    if (tmpl) {
                      setPrice(tmpl.price);
                      setDurationHours(tmpl.durationHours);
                      setDescription(tmpl.description);
                      setService1(tmpl.includedServices[0] || '');
                      setService2(tmpl.includedServices[1] || '');
                      setService3(tmpl.includedServices[2] || '');
                      setService4(tmpl.includedServices[3] || '');
                      if (tmpl.extras) setExtras(tmpl.extras);
                      if (tmpl.paymentTerms) setPaymentTerms(tmpl.paymentTerms);
                      showToast(isBg ? `Шаблонът "${tmpl.name}" беше зареден!` : `Template "${tmpl.name}" loaded!`, 'success');
                      return;
                    }
                    // Check packages
                    const pkg = currentBiz.packages?.find((p) => p.id === val);
                    if (pkg) {
                      setPrice(pkg.price);
                      setDurationHours(pkg.durationHours || 8);
                      setDescription(pkg.description);
                      setService1(pkg.features[0] || '');
                      setService2(pkg.features[1] || '');
                      setService3(pkg.features[2] || '');
                      setService4(pkg.features[3] || '');
                      showToast(isBg ? `Пакетът "${pkg.name}" беше зареден!` : `Package "${pkg.name}" loaded!`, 'success');
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-300/80 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
                >
                  <option value="">{isBg ? '--- Изберете готов пакет или шаблон ---' : '--- Choose preset package or template ---'}</option>
                  <optgroup label={isBg ? 'Вашите готови пакети от профила' : 'Your Business Packages'}>
                    {(currentBiz.packages || []).map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        📦 {pkg.name} — €{pkg.price} ({pkg.durationHours}h)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={isBg ? 'Често използвани офертни шаблони' : 'Proposal Presets'}>
                    {storage.getProposalTemplates(currentBiz.id).map((tmpl) => (
                      <option key={tmpl.id} value={tmpl.id}>
                        ⚡ {tmpl.name} — €{tmpl.price}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {isBg ? 'Крайна цена на офертата (€)' : 'Total Offer Price (€)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">€</span>
                    <input
                      type="number"
                      className="input-modern pl-8 font-extrabold text-cyan-700 text-base"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      required
                      min="1"
                    />
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-600" />
                    {isBg ? 'Продължителност (часове)' : 'Coverage Hours'}
                  </label>
                  <input
                    type="number"
                    className="input-modern"
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    required
                    min="1"
                    max="24"
                  />
                </div>
              </div>

              {/* Description message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isBg ? 'Персонално послание и представяне' : 'Proposal Pitch & Note'}
                </label>
                <textarea
                  className="input-modern"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              {/* Included deliverables */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {isBg ? 'Включени услуги и резултати' : 'Included Deliverables'}
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    className="input-modern text-xs"
                    value={service1}
                    onChange={(e) => setService1(e.target.value)}
                    placeholder={isBg ? 'Услуга 1' : 'Deliverable 1'}
                  />
                  <input
                    type="text"
                    className="input-modern text-xs"
                    value={service2}
                    onChange={(e) => setService2(e.target.value)}
                    placeholder={isBg ? 'Услуга 2' : 'Deliverable 2'}
                  />
                  <input
                    type="text"
                    className="input-modern text-xs"
                    value={service3}
                    onChange={(e) => setService3(e.target.value)}
                    placeholder={isBg ? 'Услуга 3' : 'Deliverable 3'}
                  />
                  <input
                    type="text"
                    className="input-modern text-xs"
                    value={service4}
                    onChange={(e) => setService4(e.target.value)}
                    placeholder={isBg ? 'Услуга 4' : 'Deliverable 4'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Extras */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-rose-500" />
                    {isBg ? 'Безплатен бонус към офертата' : 'Complimentary Extra (Bonus)'}
                  </label>
                  <input
                    type="text"
                    className="input-modern"
                    value={extras}
                    onChange={(e) => setExtras(e.target.value)}
                    placeholder={isBg ? 'напр. Безплатни въздушни кадри с дрон' : 'e.g. Free drone portraits'}
                  />
                </div>

                {/* Valid Until */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                    {isBg ? 'Офертата е валидна до' : 'Offer Valid Until'}
                  </label>
                  <input
                    type="date"
                    className="input-modern"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-400 font-medium">
                {isBg
                  ? 'Клиентът ще получи незабавно известие в платформата.'
                  : 'Customer will receive instant in-app notification.'}
              </span>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  className="btn-secondary-modern text-xs flex-1 sm:flex-none"
                  onClick={onClose}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary-modern text-xs flex-1 sm:flex-none"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isBg ? 'Изпращане...' : 'Sending...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{isBg ? `Изпрати оферта (€${price})` : `Send Offer (€${price})`}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
