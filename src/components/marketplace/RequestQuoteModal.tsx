import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { Business, EventType } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { X, Sparkles, ShieldCheck, Calendar, MapPin, Users, Send, Loader2 } from 'lucide-react';

interface RequestQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetBusiness?: Business;
  defaultCategory?: string;
}

export const RequestQuoteModal: React.FC<RequestQuoteModalProps> = ({
  isOpen,
  onClose,
  targetBusiness,
  defaultCategory = 'Photography',
}) => {
  const { language } = useTranslation();
  const currentUser = storage.getCurrentUser();
  const activeEvents = storage.getEvents();
  const { showToast } = useToast();

  const [selectedEventId, setSelectedEventId] = useState(activeEvents[0]?.id || '');
  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [eventTitle, setEventTitle] = useState(activeEvents[0]?.title || (language === 'bg' ? 'Сватбата на Мария и Георги' : "Maria & Georgi's Wedding"));
  const [categoryName, setCategoryName] = useState(targetBusiness?.categoryName || defaultCategory);
  const [city, setCity] = useState(targetBusiness?.city || 'Sofia');
  const [date, setDate] = useState('2027-06-18');
  const [guestCount, setGuestCount] = useState(120);
  const [budgetMin, setBudgetMin] = useState(700);
  const [budgetMax, setBudgetMax] = useState(1000);
  const [requirements, setRequirements] = useState(
    language === 'bg'
      ? 'Търсим професионално заснемане на нашия сватбен ден. Интересуваме се от непринудена репортажна фотография, фотосесия за двамата и онлайн галерия за гостите.'
      : 'Seeking professional coverage for our wedding day. Interested in natural candid photography, couple portraits, and a password-protected online gallery for our guests.'
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      storage.addRequest({
        customerId: currentUser?.id || 'guest-user',
        customerName: currentUser?.name || (language === 'bg' ? 'Клиент' : 'Guest Planner'),
        customerEmail: currentUser?.email || 'planner@eventor.com',
        eventId: selectedEventId || undefined,
        eventTitle,
        eventType,
        categoryName,
        city,
        date,
        guestCount,
        budgetMin,
        budgetMax,
        requirements,
      });

      setSubmitting(false);
      showToast(
        language === 'bg'
          ? 'Вашето запитване беше изпратено до подходящи проверени професионалисти!'
          : 'Your quote request has been sent to matching verified professionals!',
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
          className="relative w-full max-w-2xl my-auto bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 md:p-8 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white flex items-start justify-between relative overflow-hidden">
            <div className="ep-hero-grid ep-hero-grid-dark" />
            <div className="ep-aurora top-0 right-0 w-80 h-80 bg-cyan-500/25" />
            <div className="ep-flow-line absolute bottom-0 inset-x-0" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-bold tracking-wide uppercase mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {targetBusiness ? (language === 'bg' ? 'Директно запитване' : 'Direct RFQ') : (language === 'bg' ? 'Запитване за оферти' : 'Request Quotes')}
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">
                {targetBusiness
                  ? (language === 'bg' ? `Запитване към ${targetBusiness.name}` : `Request Quote from ${targetBusiness.name}`)
                  : (language === 'bg' ? 'Поискай индивидуални оферти' : 'Request Offers from Event Specialists')}
              </h3>
              <p className="text-slate-300 text-xs md:text-sm mt-1 leading-relaxed">
                {targetBusiness
                  ? (language === 'bg' ? 'Попълнете параметрите на събитието, за да получите конкретна оферта.' : 'Fill out your event details to receive an exact tailored offer.')
                  : (language === 'bg' ? 'Опишете нуждите си и проверените изпълнители ще Ви изпратят персонализирани предложения.' : 'Describe your event and verified vendors will submit custom proposals to your inbox.')}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Event Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {language === 'bg' ? 'Изберете събитие' : 'Event Workspace'}
                  </label>
                  <select
                    className="input-modern"
                    value={selectedEventId}
                    onChange={(e) => {
                      setSelectedEventId(e.target.value);
                      const ev = activeEvents.find((x) => x.id === e.target.value);
                      if (ev) {
                        setEventTitle(ev.title);
                        setCity(ev.city);
                        setDate(ev.date);
                        setGuestCount(ev.guestCount);
                        setEventType(ev.eventType);
                      }
                    }}
                  >
                    {activeEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} ({ev.city})
                      </option>
                    ))}
                    <option value="">{language === 'bg' ? '+ Ново събитие' : '+ New Unlisted Event'}</option>
                  </select>
                </div>

                {/* Event Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {language === 'bg' ? 'Тип събитие' : 'Event Type'}
                  </label>
                  <select
                    className="input-modern"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as EventType)}
                  >
                    <option value="Wedding">{language === 'bg' ? 'Сватба' : 'Wedding'}</option>
                    <option value="Birthday">{language === 'bg' ? 'Рожден ден' : 'Birthday'}</option>
                    <option value="Corporate Event">{language === 'bg' ? 'Корпоративно събитие' : 'Corporate Event'}</option>
                    <option value="Party">{language === 'bg' ? 'Парти' : 'Party'}</option>
                    <option value="Baptism">{language === 'bg' ? 'Кръщене' : 'Baptism'}</option>
                    <option value="Anniversary">{language === 'bg' ? 'Годишнина' : 'Anniversary'}</option>
                    <option value="Conference">{language === 'bg' ? 'Конференция' : 'Conference'}</option>
                    <option value="Other">{language === 'bg' ? 'Друго' : 'Other'}</option>
                  </select>
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-600" />
                    {language === 'bg' ? 'Локация / Град' : 'Location / City'}
                  </label>
                  <input
                    type="text"
                    className="input-modern"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                    {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
                  </label>
                  <input
                    type="date"
                    className="input-modern"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                {/* Guests */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-cyan-600" />
                    {language === 'bg' ? 'Очаквани гости' : 'Estimated Guests'}
                  </label>
                  <input
                    type="number"
                    className="input-modern"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    min="1"
                  />
                </div>

                {/* Budget Range */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {language === 'bg' ? 'Очакван бюджет (€)' : 'Budget Range (€)'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      className="input-modern"
                      placeholder="Min"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(Number(e.target.value))}
                      min="0"
                    />
                    <span className="text-slate-400 font-bold">-</span>
                    <input
                      type="number"
                      className="input-modern"
                      placeholder="Max"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(Number(e.target.value))}
                      min={budgetMin}
                    />
                  </div>
                </div>
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {language === 'bg' ? 'Детайлни изисквания и специфика' : 'Detailed Requirements & Expectations'}
                </label>
                <textarea
                  className="input-modern"
                  rows={4}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder={
                    language === 'bg'
                      ? 'Опишете стил, часове, желани специфични услуги, локация...'
                      : 'Describe hours of coverage, style preferences, special requests, venue details...'
                  }
                  required
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{language === 'bg' ? 'Безплатни оферти · Без обвързване' : '100% Free · No obligation'}</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  className="btn-secondary-modern text-xs flex-1 sm:flex-none"
                  onClick={onClose}
                >
                  {language === 'bg' ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary-modern text-xs flex-1 sm:flex-none"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{language === 'bg' ? 'Изпращане...' : 'Submitting...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{language === 'bg' ? 'Изпрати запитване' : 'Submit Request'}</span>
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
