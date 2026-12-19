import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Plus,
  Search,
  PieChart,
  Clock,
  Tag,
  MessageSquare,
  Send,
  ShieldCheck,
  ChevronRight,
  ListTodo,
  Wallet,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { CountdownTimer } from '../../components/events/CountdownTimer';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { AnimatedIcon, IconOrb } from '../../components/ui/AnimatedIcon';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/PageHero';
import { Reminders } from '../../components/events/Reminders';
import { CustomerEvent, Booking, BusinessOffer } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const CustomerDashboardPage: React.FC = () => {
  const { language } = useTranslation();
  const [currentUser, setCurrentUser] = useState(storage.getCurrentUser());
  const [events, setEvents] = useState<CustomerEvent[]>(storage.getEvents());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [offers, setOffers] = useState<BusinessOffer[]>(storage.getOffers());
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setEvents(storage.getEvents());
      setBookings(storage.getBookings());
      setOffers(storage.getOffers());
    });
  }, []);

  const primaryEvent = events[0];
  const totalBudget = events.reduce((sum, ev) => sum + ev.budget, 0);

  const stats = [
    {
      label: language === 'bg' ? 'Активни събития' : 'Active Events',
      value: events.length,
      hint: language === 'bg' ? 'В клиентския портал' : 'In your portal',
      icon: Calendar,
      tone: 'cyan' as const,
      accent: 'text-cyan-700',
    },
    {
      label: language === 'bg' ? 'Получени оферти' : 'Offers Received',
      value: offers.length,
      hint: language === 'bg' ? 'Чакат преглед' : 'Awaiting review',
      icon: Tag,
      tone: 'indigo' as const,
      accent: 'text-indigo-700',
    },
    {
      label: language === 'bg' ? 'Потвърдени резервации' : 'Confirmed Bookings',
      value: bookings.length,
      hint: language === 'bg' ? 'С PayPal' : 'PayPal',
      icon: ShieldCheck,
      tone: 'emerald' as const,
      accent: 'text-emerald-700',
    },
    {
      label: language === 'bg' ? 'Планиран бюджет' : 'Planned Budget',
      value: `€${totalBudget.toLocaleString()}`,
      hint: language === 'bg' ? 'За всички събития' : 'Across all events',
      icon: Wallet,
      tone: 'amber' as const,
      accent: 'text-amber-700',
    },
  ];

  return (
    <div className="relative min-h-screen bg-slate-50 py-8 overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 ep-mesh opacity-70" aria-hidden="true" />
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ========================================================================= */}
        {/* 1. WELCOME BANNER                                                         */}
        {/* ========================================================================= */}
        <div className="ep-border-flow bg-white p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <IconOrb icon={Sparkles} tone="teal" size="lg" animation="float" pulse className="hidden sm:inline-flex" />
            <div>
              <span className="ep-chip text-cyan-800">
                <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-cyan-600" />
                {language === 'bg' ? 'Клиентски Портал' : 'Customer Portal'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-1 mt-2.5">
                <span className="ep-text-gradient">
                  {language === 'bg'
                    ? `Здравейте, ${currentUser ? currentUser.name.split(' ')[0] : 'Организатор'} 👋`
                    : `Welcome back, ${currentUser ? currentUser.name.split(' ')[0] : 'Event Host'} 👋`}
                </span>
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm max-w-xl leading-relaxed">
                {language === 'bg'
                  ? 'Ето актуален статус на планираните събития, получените оферти и потвърдените резервации.'
                  : 'Here is the current status of your celebrations, vendor offers, and confirmed bookings.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn-primary-modern group inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm cursor-pointer"
              onClick={() => setIsWizardOpen(true)}
            >
              <AnimatedIcon icon={Plus} size="sm" animation="hover" />
              <span>{language === 'bg' ? 'Ново събитие' : 'New Event'}</span>
            </button>

            <Link
              to="/businesses"
              className="btn-secondary-modern group inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm text-slate-700 active:scale-[0.98] transition"
            >
              <AnimatedIcon icon={Search} size="sm" animation="hover" />
              <span>{language === 'bg' ? 'Търси изпълнители' : 'Browse Vendors'}</span>
            </Link>
          </div>
        </div>

        {/* ========================================================================= */}
        {currentUser && <Reminders key={currentUser.id} uid={currentUser.id}/>}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <Reveal key={stat.label} delay={idx * 70}>
                <div className="ep-card ep-card-sheen p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </span>
                    <IconOrb icon={StatIcon} tone={stat.tone} size="sm" animation="float" />
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-black text-slate-900 tabular-nums leading-none">
                    {stat.value}
                  </div>
                  <span className={`mt-2 block text-xs font-bold ${stat.accent}`}>{stat.hint}</span>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* 3. PRIMARY EVENT & COUNTDOWN                                              */}
        {/* ========================================================================= */}
        {primaryEvent ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Primary Event Workspace Card (8 cols) */}
            <Reveal className="lg:col-span-8">
              <div className="ep-gradient-border rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <span className="ep-chip text-indigo-800">
                      <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-indigo-500" />
                      {language === 'bg' ? 'ПРЕДСТОЯЩО СЪБИТИЕ' : 'UPCOMING CELEBRATION'}
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 mb-2 mt-2.5">{primaryEvent.title}</h2>
                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                        {primaryEvent.date}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {primaryEvent.city}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-indigo-500" />
                        {primaryEvent.guestCount} {language === 'bg' ? 'гости' : 'guests'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/events/${primaryEvent.id}`}
                    className="btn-secondary-modern group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-cyan-700 shrink-0 transition"
                  >
                    <span>{language === 'bg' ? 'Управление на събитието' : 'Manage Event Workspace'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>

                {/* Progress Meter */}
                <div className="p-5 bg-gradient-to-br from-slate-50 via-white to-cyan-50/50 rounded-2xl border border-slate-200/70 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {language === 'bg' ? 'Напредък на организацията' : 'Planning Progress'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono tabular-nums">
                      <AnimatedIcon icon={CheckCircle2} size="xs" animation="none" className="text-emerald-600" />
                      {primaryEvent.progressPercent}% {language === 'bg' ? 'Завършено' : 'Completed'}
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${primaryEvent.progressPercent}%` }}
                    />
                  </div>

                  {/* Milestone Indicators */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'bg' ? 'Създадено събитие' : 'Event created'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'bg' ? 'Локация (Резервирана)' : 'Venue booked'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-cyan-700 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" />
                      <span>{language === 'bg' ? 'Фотограф (Резервиран)' : 'Photographer (Booked)'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 inline-block" />
                      <span>{language === 'bg' ? 'Кетъринг (Има оферти)' : 'Catering (Offers in)'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 inline-block" />
                      <span>{language === 'bg' ? 'DJ & Музика' : 'DJ & Music'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 inline-block" />
                      <span>{language === 'bg' ? 'Декорация (Предстои)' : 'Decor (To-do)'}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Jump Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Link
                    to={`/events/${primaryEvent.id}?tab=checklist`}
                    className="group ep-lift p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-700"
                  >
                    <IconOrb icon={ListTodo} tone="cyan" size="xs" animation="none" />
                    <span>
                      {language === 'bg' ? 'Задачи' : 'Checklist'} ({primaryEvent.tasks.length})
                    </span>
                  </Link>

                  <Link
                    to={`/events/${primaryEvent.id}?tab=budget`}
                    className="group ep-lift p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-700"
                  >
                    <IconOrb icon={PieChart} tone="emerald" size="xs" animation="none" />
                    <span className="font-mono tabular-nums">€{primaryEvent.budget}</span>
                  </Link>

                  <Link
                    to={`/events/${primaryEvent.id}?tab=timeline`}
                    className="group ep-lift p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-700"
                  >
                    <IconOrb icon={Clock} tone="amber" size="xs" animation="none" />
                    <span>{language === 'bg' ? 'График' : 'Timeline'}</span>
                  </Link>

                  <Link
                    to="/offers"
                    className="group ep-lift p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-700"
                  >
                    <IconOrb icon={Tag} tone="indigo" size="xs" animation="none" />
                    <span>
                      {language === 'bg' ? 'Оферти' : 'Offers'} ({offers.length})
                    </span>
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Countdown & Shortcuts (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <CountdownTimer
                targetDate={primaryEvent.date}
                title={language === 'bg' ? 'ВРЕМЕ ДО СЪБИТИЕТО' : 'COUNTDOWN TO EVENT'}
              />

              {/* Quick Shortcuts */}
              <Reveal>
                <div className="ep-card p-6 space-y-2.5">
                  <div className="flex items-center gap-2 mb-3">
                    <IconOrb icon={Sparkles} tone="teal" size="xs" animation="glow" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      {language === 'bg' ? 'Бързи връзки' : 'Quick Actions'}
                    </h3>
                  </div>

                  <Link
                    to="/requests"
                    className="group p-3 rounded-xl bg-slate-50 hover:bg-cyan-50/70 border border-transparent hover:border-cyan-200/70 transition flex items-center justify-between text-xs font-bold text-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-cyan-600" />
                      <span>{language === 'bg' ? 'Моите запитвания' : 'My Broadcast Requests'}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </Link>

                  <Link
                    to="/offers"
                    className="group p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/70 border border-transparent hover:border-indigo-200/70 transition flex items-center justify-between text-xs font-bold text-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-indigo-600" />
                      <span>{language === 'bg' ? 'Сравни оферти' : 'Compare Offers'}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono tabular-nums">
                      {offers.length}
                    </span>
                  </Link>

                  <Link
                    to="/bookings"
                    className="group p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-transparent hover:border-emerald-200/70 transition flex items-center justify-between text-xs font-bold text-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'bg' ? 'Потвърдени резервации' : 'Confirmed Bookings'}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono tabular-nums">
                      {bookings.length}
                    </span>
                  </Link>

                  <Link
                    to="/messages"
                    className="group p-3 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-transparent hover:border-teal-200/70 transition flex items-center justify-between text-xs font-bold text-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-teal-600" />
                      <span>{language === 'bg' ? 'Чат с изпълнители' : 'Messages'}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        ) : (
          <Reveal>
            <div className="ep-card max-w-xl mx-auto p-12 text-center">
              <IconOrb icon={Calendar} tone="slate" size="xl" animation="float" pulse className="mx-auto mb-4" />
              <h3 className="text-xl font-black text-slate-900 mb-2">
                {language === 'bg' ? 'Все още нямате активни събития' : 'No active events yet'}
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-6 max-w-sm mx-auto leading-relaxed">
                {language === 'bg'
                  ? 'Създайте своето първо събитие, за да управлявате бюджета, списъка със задачи и получените оферти.'
                  : 'Create your first event workspace to organize budget, tasks, and offers.'}
              </p>
              <button
                type="button"
                onClick={() => setIsWizardOpen(true)}
                className="btn-primary-modern inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm cursor-pointer"
              >
                <AnimatedIcon icon={Plus} size="sm" animation="hover" />
                <span>{language === 'bg' ? 'Започни планиране' : 'Start Planning'}</span>
              </button>
            </div>
          </Reveal>
        )}

        {/* ========================================================================= */}
        {/* 4. CONFIRMED BOOKINGS SECTION                                             */}
        {/* ========================================================================= */}
        <Reveal>
          <div className="ep-card p-6 sm:p-8 space-y-6">
            <SectionHeading
              eyebrow={language === 'bg' ? 'PayPal' : 'PayPal'}
              icon={ShieldCheck}
              tone="emerald"
              iconSize="md"
              title={
                <>
                  {language === 'bg' ? 'Потвърдени изпълнители' : 'Confirmed Event Providers'}{' '}
                  <span className="font-mono tabular-nums text-slate-400">({bookings.length})</span>
                </>
              }
              description={
                language === 'bg'
                  ? 'Всички потвърдени резервации са с капаро.'
                  : 'All confirmed vendors are listed with their deposit details.'
              }
              action={
                <Link
                  to="/bookings"
                  className="btn-secondary-modern group inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-cyan-700 transition"
                >
                  <span>{language === 'bg' ? 'Всички резервации' : 'View All'}</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.length === 0 ? (
                <div className="col-span-2 py-10 text-center text-xs text-slate-400 font-medium">
                  {language === 'bg'
                    ? 'Все още нямате потвърдени резервации с капаро.'
                    : 'No confirmed vendor bookings yet.'}
                </div>
              ) : (
                bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="group ep-lift p-4 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 border border-slate-200/80 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={bk.businessLogo}
                        alt=""
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-sm shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-slate-900 truncate">{bk.businessName}</h4>
                        <div className="text-xs text-slate-500 truncate">
                          {bk.businessCategory} · {bk.eventDate}
                        </div>
                        <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span className="font-mono tabular-nums">
                            {language === 'bg' ? `Капаро: €${bk.depositAmount}` : `Deposit: €${bk.depositAmount}`}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block font-black text-sm text-slate-900 font-mono tabular-nums">
                        €{bk.totalAmount}
                      </span>
                      <Link
                        to="/messages"
                        className="inline-flex items-center gap-1 px-3 py-1 mt-1.5 rounded-lg text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>{language === 'bg' ? 'Чат' : 'Chat'}</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};
