import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Users,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  Send,
  Sparkles,
  AlertTriangle,
  X,
  ChevronDown,
  Layers,
  MessageSquare,
  CheckSquare,
  PieChart,
  CalendarCheck,
  ArrowLeftRight,
  ExternalLink,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { ChecklistTracker } from '../../components/events/ChecklistTracker';
import { BudgetTracker } from '../../components/events/BudgetTracker';
import { Guests } from '../../components/events/Guests';
import { SuggestedVendors } from '../../components/events/Availability';
import { TimelineTracker } from '../../components/events/TimelineTracker';
import { CountdownTimer } from '../../components/events/CountdownTimer';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { CompareOffersModal } from '../../components/marketplace/CompareOffersModal';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { useToast } from '../../components/common/ToastContext';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { BusinessOffer, CustomerEvent, EventType } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';

export const EventWorkspacePage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [allEvents, setAllEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [event, setEvent] = useState<CustomerEvent | undefined>(() => {
    if (id && id !== 'new') {
      return storage.getEventById(id) || storage.getEvents().find((e) => e.id === id);
    }
    return storage.getEvents()[0];
  });

  const [tab, setTab] = useState<'overview' | 'checklist' | 'budget' | 'timeline' | 'vendors' | 'requests' | 'guests'>(
    (searchParams.get('tab') as any) || 'overview'
  );

  const [isWizardOpen, setIsWizardOpen] = useState(id === 'new');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [checkoutOffer, setCheckoutOffer] = useState<BusinessOffer | null>(null);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  // Edit Event Form State
  const [editTitle, setEditTitle] = useState('');
  const [editEventType, setEditEventType] = useState<EventType>('Wedding');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('16:00');
  const [editCity, setEditCity] = useState('Sofia');
  const [editVenueName, setEditVenueName] = useState('');
  const [editGuestCount, setEditGuestCount] = useState(100);
  const [editBudget, setEditBudget] = useState(10000);
  const [editNotes, setEditNotes] = useState('');
  const [acceptOffers,setAcceptOffers]=useState(false);
  const [services,setServices]=useState<string[]>([]);

  // Handle URL ID Changes and initial loading
  useEffect(() => {
    if (id === 'new') {
      setIsWizardOpen(true);
      const first = storage.getEvents()[0];
      if (first) setEvent(first);
    } else if (id) {
      const found = storage.getEventById(id) || storage.getEvents().find((e) => e.id === id);
      if (found) {
        setEvent(found);
      } else {
        storage.fetchEvents().then((items) => {
          const match = items.find((e) => e.id === id);
          if (match) {
            setEvent(match);
          } else if (items.length > 0) {
            setEvent(items[0]);
          }
        });
      }
    } else {
      const first = storage.getEvents()[0];
      if (first) {
        setEvent(first);
      } else {
        storage.fetchEvents().then((items) => {
          if (items.length > 0) setEvent(items[0]);
        });
      }
    }
  }, [id]);

  // Subscribe to storage changes
  useEffect(() => {
    storage.fetchEvents();
    const unsub = storage.subscribe(() => {
      const currentList = storage.getEvents();
      setAllEvents(currentList);
      if (event) {
        const refreshed = currentList.find((e) => e.id === event.id);
        if (refreshed) setEvent(refreshed);
      }
    });
    return unsub;
  }, [event?.id]);

  const handleEventCreated = (newEvent: CustomerEvent) => {
    setEvent(newEvent);
    setIsWizardOpen(false);
    navigate(`/events/${newEvent.id}`);
    showToast(
      isBg
        ? `Събитието "${newEvent.title}" беше създадено успешно!`
        : `Event "${newEvent.title}" created successfully!`,
      'success'
    );
  };

  const openEditModal = () => {
    if (!event) return;
    setEditTitle(event.title);
    setEditEventType(event.eventType || (event as any).type || 'Wedding');
    setEditDate(event.date);
    setEditTime(event.time || '16:00');
    setEditCity(event.city || (event as any).location || 'Sofia');
    setEditVenueName(event.venueName || '');
    setEditGuestCount(event.guestCount || 100);
    setEditBudget(event.budget || 10000);
    setEditNotes(event.notes || '');
    setAcceptOffers(event.acceptOffers===true);
    setServices(event.serviceIds || []);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    const updated: CustomerEvent = {
      ...event,
      title: editTitle.trim(),
      eventType: editEventType,
      date: editDate,
      time: editTime,
      city: editCity,
      venueName: editVenueName.trim(),
      guestCount: Number(editGuestCount),
      budget: Number(editBudget),
      notes: editNotes.trim(),
      serviceIds:services,acceptOffers,
    };

    try { await storage.persistEvent(updated); }
    catch { showToast(isBg?'Неуспешен запис.':'Save failed.','danger'); return; }
    setEvent(updated);
    setIsEditModalOpen(false);
    showToast(
      isBg ? 'Данните за събитието бяха запазени успешно.' : 'Event details saved successfully.',
      'success'
    );
  };

  const confirmDeleteEvent = () => {
    if (!event) return;
    storage.deleteEvent(event.id);
    setIsDeleteModalOpen(false);
    showToast(isBg ? `Събитието "${event.title}" беше изтрито.` : `Event "${event.title}" was deleted.`, 'info');
    const remaining = storage.getEvents();
    if (remaining.length > 0) {
      navigate(`/events/${remaining[0].id}`);
    } else {
      navigate('/events');
    }
  };

  const requests = event ? storage.getRequests().filter((r) => r.eventId === event.id || r.eventTitle === event.title) : [];
  const offers = storage.getOffers();
  const bookings = event ? storage.getBookings().filter((b) => b.eventId === event.id || b.eventTitle === event.title) : [];

  if (!event) {
    const activeUser = storage.getCurrentUser();
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 bg-slate-50">
        <EventWizardModal
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onCreated={handleEventCreated}
        />
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center border border-slate-200/80 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto mb-4 border border-cyan-100">
            <CalendarPlus className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">
            {!activeUser
              ? isBg ? 'Влезте за да създадете събитие' : 'Sign In to Create an Event'
              : isBg ? 'Няма намерено събитие' : 'No Event Selected'}
          </h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            {!activeUser
              ? isBg
                ? 'Само регистрирани потребители могат да създават и управляват събития в Eventor. Регистрирайте се безплатно или влезте в профила си.'
                : 'Only registered users can create and manage events on Eventor. Create a free account or sign in to get started.'
              : isBg
              ? 'Все още нямате създадено събитие или избраното ID не съществува. Създайте вашето събитие сега, за да управлявате бюджета, графика и запитванията си.'
              : 'You do not have an event created yet. Start planning your special day with our automated task tracker, budget allocations, and quotes.'}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            {!activeUser ? (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                >
                  <span>{isBg ? 'Регистрация' : 'Create Account'}</span>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-2xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                >
                  {isBg ? 'Вход' : 'Sign In'}
                </Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                  onClick={() => setIsWizardOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isBg ? 'Създай ново събитие' : 'Create New Event'}</span>
                </button>
                <Link
                  to="/events"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-2xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                >
                  {isBg ? 'Към списъка със събития' : 'View All Events'}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleAcceptOffer = (offer: BusinessOffer) => {
    setCheckoutOffer(offer);
  };

  const handlePaymentSuccess = (result?: PayPalSuccessResult) => {
    if (checkoutOffer) {
      if (result && result.status !== 'COMPLETED') storage.acceptOffer(
        checkoutOffer.id,
        result
          ? {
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
            }
          : undefined
      );
      showToast(
        result?.isDemo
          ? (isBg
              ? `Демо плащането е симулирано. Резервацията с ${checkoutOffer.businessName} е записана с чакащо капаро.`
              : `Demo payment simulated. Booking with ${checkoutOffer.businessName} saved with a pending deposit.`)
          : result?.paymentMethod === 'CASH'
            ? (isBg
                ? `Резервацията в брой с ${checkoutOffer.businessName} е потвърдена!`
                : `Cash booking with ${checkoutOffer.businessName} is confirmed.`)
            : (isBg
                ? `Капарото през PayPal е платено! Резервацията с ${checkoutOffer.businessName} е потвърдена.`
                : `PayPal Deposit paid! Booking with ${checkoutOffer.businessName} is confirmed.`),
        result?.isDemo ? 'info' : 'success'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      {/* Modals */}
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCreated={handleEventCreated}
      />

      <RequestQuoteModal isOpen={isQuoteOpen} onClose={() => setIsQuoteOpen(false)} />
      <CompareOffersModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        offers={offers}
        onAcceptOffer={handleAcceptOffer}
      />
      <PayPalCheckoutModal
        isOpen={!!checkoutOffer}
        onClose={() => setCheckoutOffer(null)}
        offer={checkoutOffer}
        onSuccess={handlePaymentSuccess}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && event && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setIsDeleteModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-black text-slate-900 mb-2">
                {isBg ? 'Изтриване на събитие' : 'Delete Event'}
              </h4>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                {isBg
                  ? `Сигурни ли сте, че искате да изтриете "${event.title}"? Всички данни за бюджета, чеклиста и графика ще бъдат премахнати.`
                  : `Are you sure you want to delete "${event.title}"? All budget records, checklists, and timelines will be permanently removed.`}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-2xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                  onClick={() => setIsDeleteModalOpen(false)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl font-bold text-sm text-white bg-rose-600 hover:bg-rose-500 transition shadow-sm cursor-pointer"
                  onClick={confirmDeleteEvent}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isBg ? 'Да, изтрий' : 'Yes, Delete'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Event Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
            onClick={() => setIsEditModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="max-w-2xl w-full my-8 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center border border-cyan-100">
                    <Pencil className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    {isBg ? 'Редактиране на събитие' : 'Edit Event Workspace'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="p-6 sm:p-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Заглавие на събитието' : 'Event Title'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Тип събитие' : 'Event Category'}
                    </label>
                    <select
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition bg-white"
                      value={editEventType}
                      onChange={(e) => setEditEventType(e.target.value as EventType)}
                    >
                      <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                      <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                      <option value="Corporate Event">{isBg ? 'Корпоративно събитие' : 'Corporate Event'}</option>
                      <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                      <option value="Baptism">{isBg ? 'Кръщене' : 'Baptism'}</option>
                      <option value="Anniversary">{isBg ? 'Юбилей' : 'Anniversary'}</option>
                      <option value="Conference">{isBg ? 'Конференция' : 'Conference'}</option>
                      <option value="Other">{isBg ? 'Друго' : 'Other'}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Дата на събитието' : 'Date of Event'}
                    </label>
                    <input
                      type="date"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Начален час' : 'Start Time'}
                    </label>
                    <input
                      type="time"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Град / Населено място' : 'City / Location'}
                    </label>
                    <CitySelect
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition bg-white"
                      value={editCity}
                      onChange={(val) => setEditCity(val)}
                      language={language}
                      required
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Име на локация / Зала' : 'Venue / Hall Name'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={editVenueName}
                      onChange={(e) => setEditVenueName(e.target.value)}
                      placeholder="напр. Резиденция Бояна, Хотел Маринела..."
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Брой поканени гости' : 'Guest Count'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="2000"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={editGuestCount}
                      onChange={(e) => setEditGuestCount(Number(e.target.value))}
                      required
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Прогнозен бюджет (€)' : 'Estimated Budget (€)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">€</span>
                      <input
                        type="number"
                        min="100"
                        step="100"
                        className="w-full pl-8 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition font-mono"
                        value={editBudget}
                        onChange={(e) => setEditBudget(Number(e.target.value))}
                        required
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-12">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Бележки и концептуална визия' : 'Event Vision & Notes'}
                    </label>
                    <textarea
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder={isBg ? 'Стил, цветова гама, специални изисквания...' : 'Theme, color palette, special requirements...'}
                    />
                    <label className="flex items-center gap-2 my-3 font-bold text-sm">
                      <input type="checkbox" checked={acceptOffers} onChange={e=>setAcceptOffers(e.target.checked)}/>
                      {isBg?'Получавай оферти от изпълнители':'Receive vendor proposals'}
                    </label>
                    {acceptOffers && <>
                      <p className="text-xs mb-3">{isBg?'Видими са видът, градът, датата, броят гости и търсените услуги.':'Vendors see type, city, date, guest count and selected services.'}</p>
                      <div className="flex flex-wrap gap-2">{storage.getCategories().map(c=>
                        <button type="button" className="ep-pill-tab" key={c.id} aria-pressed={services.includes(c.id)}
                          onClick={()=>setServices(prev=>prev.includes(c.id)?prev.filter(id=>id!==c.id):[...prev,c.id])}>
                          {services.includes(c.id)?'✓ ':''}{(isBg?c.nameBg:c.nameEn)||c.name}
                        </button>)}</div>
                    </>}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    className="px-5 py-2.5 rounded-2xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                  >
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Workspace Top Header */}
        <div className="ep-panel-heading">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              {/* Breadcrumbs & Event Switcher */}
              <div className="flex items-center gap-2 mb-3 flex-wrap text-xs">
                <Link to="/events" className="text-slate-500 hover:text-cyan-600 font-bold transition flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                  <span>{isBg ? 'Всички събития' : 'All Events'}</span>
                </Link>
                <span className="text-slate-300">/</span>

                {/* Event Switcher Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer border border-slate-200/60"
                    onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                    title={isBg ? 'Превключи към друго събитие' : 'Switch Event'}
                  >
                    <ArrowLeftRight className="w-3 h-3 text-cyan-600" />
                    <span className="truncate max-w-[180px]">{event.title}</span>
                    <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isSwitcherOpen && (
                    <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-30">
                      <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {isBg ? 'Вашите събития' : 'Your Events'} ({allEvents.length})
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-1">
                        {allEvents.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition cursor-pointer ${
                              ev.id === event.id ? 'bg-cyan-50 text-cyan-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                            }`}
                            onClick={() => {
                              setIsSwitcherOpen(false);
                              navigate(`/events/${ev.id}`);
                            }}
                          >
                            <span className="truncate mr-2">{ev.title}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                              {ev.eventType || ev.type}
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 mt-2 pt-2 space-y-1">
                        <button
                          type="button"
                          className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold text-cyan-600 hover:bg-cyan-50 flex items-center gap-1.5 transition cursor-pointer"
                          onClick={() => {
                            setIsSwitcherOpen(false);
                            setIsWizardOpen(true);
                          }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isBg ? 'Създай ново събитие' : 'Create New Event'}</span>
                        </button>
                        <Link
                          to="/events"
                          className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 transition"
                          onClick={() => setIsSwitcherOpen(false)}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>{isBg ? 'Списък със събития' : 'All Events Overview'}</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-50 text-cyan-700 border border-cyan-100">
                  {event.eventType || event.type}
                </span>
              </div>

              {/* Event Title */}
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-3">
                {event.title}
              </h1>

              {/* Metadata Badges Strip */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                  <strong className="text-slate-800 font-bold">{event.date}</strong> {event.time && `· ${event.time}`}
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>{event.city || event.location} {event.venueName && `(${event.venueName})`}</span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-sky-500" />
                  <span>{event.guestCount} {isBg ? 'гости' : 'guests'}</span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                  <strong className="text-emerald-600 font-black font-mono">€{event.budget.toLocaleString()}</strong>
                  <span>{isBg ? 'бюджет' : 'budget'}</span>
                </span>
              </div>
            </div>

            {/* Action Buttons Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                onClick={() => setIsWizardOpen(true)}
                title={isBg ? 'Създай ново събитие' : 'Create New Event'}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-xs text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 active:scale-95 transition cursor-pointer"
                onClick={openEditModal}
                title={isBg ? 'Редактирай данни за събитието' : 'Edit Event Details'}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isBg ? 'Редактирай' : 'Edit'}</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-xs text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 active:scale-95 transition cursor-pointer"
                onClick={() => setIsDeleteModalOpen(true)}
                title={isBg ? 'Изтрий това събитие' : 'Delete this Event'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isBg ? 'Изтрий' : 'Delete'}</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                onClick={() => setIsQuoteOpen(true)}
              >
                <Send className="w-3.5 h-3.5 text-cyan-600" />
                <span>{isBg ? 'Запитване' : 'Request Quotes'}</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                onClick={() => setIsCompareOpen(true)}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isBg ? 'Сравни' : 'Compare'}</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 pt-5 border-t border-slate-100 overflow-x-auto pb-1 no-scrollbar">
            {[
              { key: 'overview', label: isBg ? 'Общ преглед' : 'Overview', icon: Layers },
              { key: 'guests', label: isBg ? 'Покани и гости' : 'Invitations & guests', icon: Users },
              {
                key: 'checklist',
                label: isBg ? `Контролен списък (${event.tasks.length})` : `Checklist (${event.tasks.length})`,
                icon: CheckSquare,
              },
              { key: 'budget', label: isBg ? 'Бюджетен планьор' : 'Budget Tracker', icon: PieChart },
              { key: 'timeline', label: isBg ? 'Дневен график' : 'Timeline Schedule', icon: Clock },
              {
                key: 'vendors',
                label: isBg ? `Изпълнители и резервации (${bookings.length})` : `Vendors & Bookings (${bookings.length})`,
                icon: CalendarCheck,
              },
              {
                key: 'requests',
                label: isBg ? `Публични запитвания (${requests.length})` : `Broadcast Requests (${requests.length})`,
                icon: Send,
              },
            ].map((t) => {
              const TabIcon = t.icon;
              const isActive = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-600/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  onClick={() => setTab(t.key as any)}
                >
                  <TabIcon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Overview */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              {/* Event Notes & Concept Card */}
              <SuggestedVendors event={event}/>
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    {isBg ? 'Бележки и концепция за събитието' : 'Event Notes & Concept'}
                  </h3>
                  <button
                    type="button"
                    className="text-xs font-bold text-cyan-600 hover:text-cyan-700 inline-flex items-center gap-1 cursor-pointer"
                    onClick={openEditModal}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Редактирай' : 'Edit'}</span>
                  </button>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {event.notes || (isBg ? 'Все още няма въведени концептуални бележки. Кликнете "Редактирай", за да добавите вашата визия.' : 'No specific vision notes written yet. Click "Edit" to add your concept.')}
                </p>
              </div>

              {/* Checklist Tracker Preview */}
              <ChecklistTracker event={event} />
            </div>

            <div className="lg:col-span-4 space-y-6">
              <CountdownTimer
                targetDate={event.date}
                time={event.time}
                title={isBg ? 'ВРЕМЕ ДО ГОЛЕМИЯ ДЕН' : 'COUNTDOWN TO THE BIG DAY'}
              />

              {/* Key Vendors Summary Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-base font-bold text-slate-900">
                    {isBg ? 'Потвърдени изпълнители' : 'Confirmed Vendors'}
                  </h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                    {bookings.length} {isBg ? 'резервации' : 'bookings'}
                  </span>
                </div>
                {bookings.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-slate-400 text-xs mb-4">
                      {isBg
                        ? 'Все още нямате потвърдени резервации за това събитие.'
                        : 'No booked vendors for this event yet.'}
                    </p>
                    <Link
                      to="/businesses"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition"
                    >
                      <span>{isBg ? 'Намери изпълнители' : 'Browse Vendors'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {bookings.map((bk) => (
                      <div key={bk.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center gap-3">
                        <img
                          src={bk.businessLogo}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-slate-900 text-xs block truncate">{bk.businessName}</span>
                          <span className="text-slate-400 text-[11px] block truncate">
                            {bk.businessCategory} · €{bk.totalAmount}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] shrink-0">
                          {isBg ? 'Потвърдено' : 'Confirmed'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Checklist */}
        {tab === 'checklist' && <ChecklistTracker event={event} />}

        {/* Tab 3: Budget */}
        {tab === 'guests' && <Guests key={event.id} event={event}/>}
        {tab === 'budget' && <div className="space-y-5"><Guests key={event.id} event={event} summary/><BudgetTracker event={event} /></div>}

        {/* Tab 4: Timeline */}
        {tab === 'timeline' && <TimelineTracker event={event} />}

        {/* Tab 5: Vendors */}
        {tab === 'vendors' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {isBg ? 'Резервирани изпълнители и капаро' : 'Booked Vendors & Deposits'}
                </h3>
                <p className="text-slate-500 text-xs mt-1">
                  {isBg
                    ? 'Преглед на договори, разписки за депозити и директна комуникация.'
                    : 'Review contracts, deposit receipts, and direct messaging channels.'}
                </p>
              </div>
              <Link
                to="/businesses"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBg ? 'Резервирай друга услуга' : 'Book Another Service'}</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.length === 0 ? (
                <div className="col-span-2 py-12 text-center text-slate-400 text-sm">
                  {isBg ? 'Нямате резервирани услуги за това събитие.' : 'No booked vendors for this event yet.'}
                </div>
              ) : (
                bookings.map((bk) => (
                  <div className="p-5 bg-slate-50 rounded-3xl border border-slate-200/70 space-y-4" key={bk.id}>
                    <div className="flex items-center gap-3">
                      <img
                        src={bk.businessLogo}
                        alt={bk.businessName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-sm"
                      />
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{bk.businessName}</h4>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
                          {bk.businessCategory}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-2xl border border-slate-200/60 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-500">
                        <span>{isBg ? 'Обща стойност на услугата' : 'Total Service Value'}</span>
                        <span className="font-black text-slate-900 font-mono">€{bk.totalAmount}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>{isBg ? 'Капаро' : 'Deposit'} · {bk.depositStatus ?? 'PENDING'}</span>
                        <span className="font-black text-emerald-600 font-mono">€{bk.depositAmount}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500 pt-1 border-t border-slate-100">
                        <span>{isBg ? 'Статус' : 'Status'}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                          {bk.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <Link
                        to="/messages"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Чат с изпълнителя' : 'Message Vendor'}</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Requests */}
        {tab === 'requests' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {isBg ? 'Публични запитвания за това събитие' : 'Broadcast Requests for this Event'}
                </h3>
                <p className="text-slate-500 text-xs mt-1">
                  {isBg
                    ? 'Запитвания, изпратени към доставчици на съответните услуги.'
                    : 'Customer requests sent out to service providers.'}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                onClick={() => setIsQuoteOpen(true)}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBg ? 'Ново запитване' : 'New Request'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {requests.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  {isBg ? 'Няма активни запитвания за това събитие.' : 'No broadcast requests for this event yet.'}
                </div>
              ) : (
                requests.map((r) => (
                  <div
                    key={r.id}
                    className="p-5 bg-slate-50 rounded-3xl border border-slate-200/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-cyan-500/30 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-100 text-cyan-800">
                          {r.categoryName}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {isBg ? 'Бюджет:' : 'Budget:'} €{r.budgetMin} – €{r.budgetMax}
                        </h4>
                      </div>
                      <p className="text-slate-600 text-xs">{r.requirements}</p>
                      <span className="text-slate-400 text-[11px] block">
                        {isBg
                          ? `Изпратено на ${r.createdAt} · ${r.offersCount} получени оферти`
                          : `Submitted ${r.createdAt} · ${r.offersCount} offers received`}
                      </span>
                    </div>

                    <div className="shrink-0">
                      <Link
                        to="/offers"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 transition"
                      >
                        <span>{isBg ? `Виж оферти (${r.offersCount})` : `View Offers (${r.offersCount})`}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
