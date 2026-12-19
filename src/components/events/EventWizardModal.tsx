import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { EventType, CustomerEvent } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../common/CitySelect';
import {
  X, ChevronRight, ChevronLeft, Check,
  Heart, Cake, Building2, Music, Baby, Gem,
  Calendar, Clock, MapPin, Users, Wallet, FileText, Sparkles,
} from 'lucide-react';

interface EventWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (event: CustomerEvent) => void;
}

const EVENT_TYPES = (isBg: boolean) => [
  {
    type: 'Wedding',
    label: isBg ? 'Сватба' : 'Wedding',
    icon: Heart,
    color: 'from-rose-500 to-pink-500',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-700',
    desc: isBg ? 'Граждански брак, църковен ритуал и тържество' : 'Civil ritual, church ceremony & reception',
  },
  {
    type: 'Birthday',
    label: isBg ? 'Рожден ден' : 'Birthday',
    icon: Cake,
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    desc: isBg ? 'Юбилеи, детски рождени дни и празненства' : 'Milestones, kids parties & jubilees',
  },
  {
    type: 'Corporate Event',
    label: isBg ? 'Корпоративно' : 'Corporate Event',
    icon: Building2,
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    desc: isBg ? 'Гала вечери, тиймбилдинги и конференции' : 'Galas, product launches & conferences',
  },
  {
    type: 'Party',
    label: isBg ? 'Парти' : 'Party',
    icon: Music,
    color: 'from-purple-500 to-violet-500',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-700',
    desc: isBg ? 'Коктейли, частни събирания и фестивали' : 'Cocktails, private gigs & festivals',
  },
  {
    type: 'Baptism',
    label: isBg ? 'Кръщене' : 'Baptism',
    icon: Baby,
    color: 'from-sky-400 to-cyan-400',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    text: 'text-sky-700',
    desc: isBg ? 'Семеен ритуал и празничен обяд' : 'Family celebration & christenings',
  },
  {
    type: 'Anniversary',
    label: isBg ? 'Годишнина' : 'Anniversary',
    icon: Gem,
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    desc: isBg ? 'Златни и сребърни сватби и празници' : 'Golden jubilees & silver milestones',
  },
];

export const EventWizardModal: React.FC<EventWizardModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = storage.getCurrentUser();
  const categories = storage.getCategories();

  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [title, setTitle] = useState(isBg ? 'Моето вълшебно събитие' : 'My Dream Celebration');
  const [date, setDate] = useState('2027-06-18');
  const [time, setTime] = useState('16:00');
  const [city, setCity] = useState('Sofia');
  const [venueName, setVenueName] = useState('');
  const [guestCount, setGuestCount] = useState(100);
  const [budget, setBudget] = useState(8000);
  const [selectedServices, setSelectedServices] = useState<string[]>(['cat-photography','cat-venues','cat-djs','cat-catering']);
  const [acceptOffers,setAcceptOffers]=useState(true);
  const [saving,setSaving]=useState(false);
  const [requirements, setRequirements] = useState('');

  if (!isOpen) return null;

  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm" onClick={onClose}>
        <div
          className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-slate-100"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto mb-4 border border-cyan-100">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">
            {isBg ? 'Необходима е регистрация' : 'Account Required'}
          </h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            {isBg
              ? 'Само регистрирани потребители могат да създават и управляват събития. Влезте в профила си или се регистрирайте безплатно.'
              : 'Only registered users can create and manage events. Sign in to your account or register for free to start planning.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/register');
              }}
              className="btn-primary-modern text-sm py-2.5 px-5 shadow-sm cursor-pointer"
            >
              {isBg ? 'Регистрация' : 'Create Account'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/login');
              }}
              className="px-5 py-2.5 rounded-2xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              {isBg ? 'Вход' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalSteps = 7;
  const progressPercent = Math.round((step / totalSteps) * 100);
  const eventTypes = EVENT_TYPES(isBg);
  const currentEventType = eventTypes.find((e) => e.type === eventType);

  const toggleService = (srv: string) => {
    setSelectedServices((prev) => prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]);
  };

  const handleFinish = async () => {
    if(saving)return;
    if (!currentUser) {
      showToast(
        isBg ? 'Само регистрирани потребители могат да създават събития.' : 'Only registered users can create events.',
        'warning'
      );
      onClose();
      navigate('/login');
      return;
    }

    const newEvent: CustomerEvent = {
      id: `event-${crypto.randomUUID()}`,
      customerId: currentUser.id,
      serviceIds: categories.filter(c=>selectedServices.includes(c.id)).map(c=>c.id),
      acceptOffers,
      title: title || (isBg ? `${eventType} в ${city}` : `${eventType} in ${city}`),
      eventType,
      date,
      time,
      city,
      venueName: venueName || undefined,
      guestCount,
      budget,
      notes: requirements,
      progressPercent: 25,
      tasks: isBg
        ? [
          { id: `t1-${Date.now()}`, title: 'Потвърждаване на договор за локация', category: 'Локация', completed: false },
          { id: `t2-${Date.now()}`, title: 'Ангажиране на главен фотограф', category: 'Фото/Видео', completed: false },
          { id: `t3-${Date.now()}`, title: 'Избор на кетъринг меню и дегустация', category: 'Кетъринг', completed: false },
          { id: `t4-${Date.now()}`, title: 'Резервиране на DJ или бенд на живо', category: 'Музика/DJ', completed: false },
          { id: `t5-${Date.now()}`, title: 'Изпращане на покани до гостите', category: 'Гости', completed: false },
        ]
        : [
          { id: `t1-${Date.now()}`, title: 'Confirm event venue contract', category: 'Venue', completed: false },
          { id: `t2-${Date.now()}`, title: 'Hire lead photographer', category: 'Photography', completed: false },
          { id: `t3-${Date.now()}`, title: 'Choose catering menu & tastings', category: 'Catering', completed: false },
          { id: `t4-${Date.now()}`, title: 'Book DJ or live band', category: 'Music', completed: false },
          { id: `t5-${Date.now()}`, title: 'Send invitations to guests', category: 'Invitations', completed: false },
        ],
      budgets: isBg
        ? [
          { id: `b1-${Date.now()}`, category: 'Локация', allocated: Math.round(budget * 0.35), spent: 0 },
          { id: `b2-${Date.now()}`, category: 'Кетъринг', allocated: Math.round(budget * 0.25), spent: 0 },
          { id: `b3-${Date.now()}`, category: 'Фотография', allocated: Math.round(budget * 0.15), spent: 0 },
          { id: `b4-${Date.now()}`, category: 'DJ и Музика', allocated: Math.round(budget * 0.1), spent: 0 },
          { id: `b5-${Date.now()}`, category: 'Декорация и Торта', allocated: Math.round(budget * 0.15), spent: 0 },
        ]
        : [
          { id: `b1-${Date.now()}`, category: 'Venue', allocated: Math.round(budget * 0.35), spent: 0 },
          { id: `b2-${Date.now()}`, category: 'Catering', allocated: Math.round(budget * 0.25), spent: 0 },
          { id: `b3-${Date.now()}`, category: 'Photography', allocated: Math.round(budget * 0.15), spent: 0 },
          { id: `b4-${Date.now()}`, category: 'Music & DJ', allocated: Math.round(budget * 0.1), spent: 0 },
          { id: `b5-${Date.now()}`, category: 'Decoration & Cake', allocated: Math.round(budget * 0.15), spent: 0 },
        ],
      timeline: isBg
        ? [
          { id: `tl1-${Date.now()}`, time: '15:00', title: 'Посрещане на гостите', description: 'Коктейл за добре дошли и музика' },
          { id: `tl2-${Date.now()}`, time: '16:00', title: 'Официален старт на събитието', description: 'Тържествена част и церемония' },
          { id: `tl3-${Date.now()}`, time: '18:30', title: 'Вечеря и наздравици', description: 'Сервиране на празничното меню' },
          { id: `tl4-${Date.now()}`, time: '21:00', title: 'Парти и танци', description: 'Откриване на дансинга' },
        ]
        : [
          { id: `tl1-${Date.now()}`, time: '15:00', title: 'Guest Arrival', description: 'Welcome drinks & music' },
          { id: `tl2-${Date.now()}`, time: '16:00', title: 'Main Ceremony / Event Start', description: 'Official rituals' },
          { id: `tl3-${Date.now()}`, time: '18:30', title: 'Dinner & Toasts', description: 'Gourmet banquet served' },
          { id: `tl4-${Date.now()}`, time: '21:00', title: 'Party & Celebration', description: 'Dance floor open' },
        ],
    };

    setSaving(true);
    try { await storage.persistEvent(newEvent); }
    catch {
      showToast(isBg?'Събитието не беше запазено. Проверете връзката и профила си.':'Could not save event. Check your connection and account.','danger');
      return;
    } finally { setSaving(false); }
    showToast(isBg ? `Събитието "${newEvent.title}" беше създадено успешно!` : `Event "${newEvent.title}" created!`, 'success');
    if (onCreated) onCreated(newEvent);
    onClose();
    navigate(`/events/${newEvent.id}`);
  };

  const CATEGORY_BG: Record<string, string> = {
    Venues: 'Локации и зали',
    Photography: 'Фотография',
    Videography: 'Видеозаснемане',
    'DJs & Music': 'DJ и Музика',
    Catering: 'Кетъринг',
    'Decor & Flowers': 'Декорация и Цветя',
    'Event Planning': 'Организация и Агенции',
    'Hair & Makeup': 'Прическа и Грим',
    'Cakes & Desserts': 'Торти и Сладкарство',
    'Hosts & Animators': 'Водещи и Аниматори',
    'Lighting & Effects': 'Осветление и Ефекти',
    'Transport & Cars': 'Транспорт и Автомобили',
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[1055] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl max-h-[92dvh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with Progress */}
          <div className="ep-mesh shrink-0 border-b border-slate-200/80 p-5">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-cyan-600 text-white">
                  <Sparkles className="w-3 h-3" />
                  {isBg ? `Стъпка ${step} от ${totalSteps}` : `Step ${step} of ${totalSteps}`}
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  {progressPercent}% {isBg ? 'завършено' : 'complete'}
                </span>
              </div>
              <button
                type="button"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                onClick={onClose}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Step Body */}
          <div key={step} className="overflow-y-auto p-5 sm:p-8">

            {/* Step 1: Event Type */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1.5">
                  {isBg ? 'Какво събитие планирате?' : 'What kind of event are you planning?'}
                </h3>
                <p className="text-slate-500 text-sm mb-5">
                  {isBg
                    ? 'Изберете тип събитие, за да получите персонализирани задачи и препоръки.'
                    : 'Choose an event category to receive customized tasks and service recommendations.'}
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {eventTypes.map((item) => {
                    const Icon = item.icon;
                    const selected = eventType === item.type;
                    return (
                      <button type="button" aria-pressed={selected}
                        key={item.type}
                        className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-all ${selected
                          ? `${item.border} ${item.bg} shadow-sm`
                          : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                          }`}
                        onClick={() => {
                          setEventType(item.type as EventType);
                          setTitle(isBg ? `${item.label} тържество` : `${item.type} Celebration`);
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${item.color} shadow-sm shrink-0`}>
                            <Icon className={`w-5 h-5 text-white ${selected ? 'ep-icon-float' : ''}`} />
                          </div>
                          <div className="min-w-0">
                            <div className={`font-bold text-sm ${selected ? item.text : 'text-slate-900'}`}>{item.label}</div>
                            <div className="text-[11px] text-slate-500 leading-tight truncate">{item.desc}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 2: Date & Time */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${currentEventType?.color || 'from-cyan-500 to-teal-500'} shadow-sm shrink-0`}>
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {isBg ? 'Кога ще се проведе събитието?' : 'When is your event?'}
                    </h3>
                    <p className="text-slate-500 text-xs">{isBg ? 'Посочете очаквана дата и начален час.' : 'Set your target date and start time.'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Заглавие на събитието' : 'Event Title'}
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={isBg ? 'напр. Сватбата на Мария и Георги' : "e.g. Maria & Georgi's Wedding"}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        {isBg ? 'Дата на събитието' : 'Event Date'}
                      </label>
                      <input
                        type="date"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                        {isBg ? 'Начален час' : 'Start Time'}
                      </label>
                      <input
                        type="time"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Location */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-rose-500 to-pink-500 shadow-sm shrink-0">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {isBg ? 'Къде ще се проведе тържеството?' : 'Where will the celebration be?'}
                    </h3>
                    <p className="text-slate-500 text-xs">{isBg ? 'Изберете град и локация.' : 'Select the primary city and venue.'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Град / Област' : 'City / Region'}
                    </label>
                    <CitySelect
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
                      value={city}
                      onChange={(val) => setCity(val)}
                      language={language}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                      {isBg ? 'Локация (по избор)' : 'Venue Name (Optional)'}
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder={isBg ? 'напр. Ресторант Витоша' : 'e.g. Grand Vitosha Estate'}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Guest Count */}
            {step === 4 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-500 to-purple-500 shadow-sm shrink-0">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {isBg ? 'Колко гости очаквате?' : 'How many guests are you expecting?'}
                    </h3>
                    <p className="text-slate-500 text-xs">{isBg ? 'Помага на локациите и кетъринг за точен капацитет.' : 'Helps venues and caterers provide accurate capacity.'}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center py-6">
                  <div className="text-7xl font-black text-cyan-600 mb-1">{guestCount}</div>
                  <span className="text-slate-500 font-semibold mb-6 text-sm">
                    {isBg ? 'Поканени гости' : 'Invited Guests'}
                  </span>
                  <input
                    type="range"
                    className="w-3/4 accent-cyan-600"
                    min="10" max="500" step="5"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                  <div className="flex justify-between w-3/4 text-slate-400 text-xs mt-2">
                    <span>{isBg ? 'Камерно (10–30)' : 'Intimate (10–30)'}</span>
                    <span>{isBg ? 'Средно (50–150)' : 'Medium (50–150)'}</span>
                    <span>{isBg ? 'Голямо (200+)' : 'Grand (200+)'}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Budget */}
            {step === 5 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-500 shadow-sm shrink-0">
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {isBg ? 'Какъв е прогнозният ви бюджет?' : 'What is your estimated budget?'}
                    </h3>
                    <p className="text-slate-500 text-xs">{isBg ? 'Ще генерираме автоматично разпределение по пера.' : 'We will auto-generate a budget breakdown.'}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center py-6">
                  <div className="text-6xl font-black text-emerald-600 mb-1">€{budget.toLocaleString()}</div>
                  <span className="text-slate-500 font-semibold mb-6 text-sm">
                    {isBg ? 'Общ прогнозен бюджет' : 'Total Estimated Budget'}
                  </span>
                  <input
                    type="range"
                    className="w-3/4 accent-emerald-600"
                    min="1000" max="30000" step="500"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                  />
                  <div className="flex justify-between w-3/4 text-slate-400 text-xs mt-2">
                    <span>€1,000</span>
                    <span>€10,000</span>
                    <span>€30,000+</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 6: Services Needed */}
            {step === 6 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1.5">
                  {isBg ? 'Какви услуги ще са ви необходими?' : 'Which services will you need?'}
                </h3>
                <p className="text-slate-500 text-sm mb-5">
                  {isBg ? 'Изберете категориите професионалисти, които искате да наемете.' : 'Select the professional categories you wish to source.'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {categories.map((c) => {
                    const selected = selectedServices.includes(c.id);
                    const displayName = isBg ? (c.nameBg || CATEGORY_BG[c.name] || c.name) : c.nameEn || c.name;
                    return (
                      <button type="button" aria-pressed={selected}
                        key={c.id}
                        className={`p-2.5 rounded-xl border-2 flex items-center gap-2 cursor-pointer transition-all ${selected ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                          }`}
                        onClick={() => toggleService(c.id)}
                      >
                        {selected ? <Check className="ep-icon-pop w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
                        <span className="text-xs text-left font-semibold">{displayName}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 7: Requirements */}
            {step === 7 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-500 shadow-sm shrink-0">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {isBg ? 'Имате ли специални изисквания?' : 'Any special vision or requirements?'}
                    </h3>
                    <p className="text-slate-500 text-xs">{isBg ? 'Споделете бележки за тема, стил и цветове.' : 'Share notes about theme, music style, or traditions.'}</p>
                  </div>
                </div>
                <textarea
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition resize-none"
                  rows={4}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Модерен романтичен стил, церемония на открито с акустична цигулка...'
                      : 'e.g. Modern romantic style, outdoor ceremony with acoustic violin, cocktail bar...'
                  }
                />
                <label className="mt-4 flex gap-3 p-4 bg-cyan-50 rounded-2xl cursor-pointer text-sm">
                  <input type="checkbox" className="size-5 shrink-0 accent-teal-600" checked={acceptOffers} onChange={e=>setAcceptOffers(e.target.checked)}/>
                  <span><strong>{isBg?'Получавай индивидуални оферти':'Receive custom offers'}</strong>
                    <span className="block text-xs mt-1 text-slate-600">{isBg?'Бизнесите ще виждат вида, датата, града, броя гости и избраните услуги. Бележките и контактите остават лични.':'Vendors see the event type, date, city, guest count and services. Notes and contacts stay private.'}</span>
                  </span>
                </label>
              </motion.div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="flex justify-between items-center px-6 py-4 bg-slate-50/80 border-t border-slate-200/80">
            {step > 1 ? (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
                onClick={() => setStep(step - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
                {isBg ? 'Назад' : 'Back'}
              </button>
            ) : <div />}

            {step < totalSteps ? (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition shadow-md shadow-cyan-600/20 cursor-pointer"
                onClick={() => setStep(step + 1)}
              >
                {isBg ? 'Продължи' : 'Continue'}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                onClick={handleFinish}
                disabled={saving}
              >
                <Check className="w-4 h-4" />
                {isBg ? 'Създай събитието' : 'Create My Event Workspace'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
