import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CalendarHeart,
  Briefcase,
  ShieldCheck,
  Star,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Users,
  Building2,
  Camera,
  Music,
  Utensils,
  Calculator,
  ChevronRight,
  MessageSquare,
  Award,
  Zap,
  Quote,
  MapPin,
  Search,
  Clock,
  BadgeCheck,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { CategoryCard } from '../../components/marketplace/CategoryCard';
import { SearchBar } from '../../components/marketplace/SearchBar';
import { AnimatedIcon, IconOrb, type OrbTone } from '../../components/ui/AnimatedIcon';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/PageHero';
import { useTranslation } from '../../i18n/LanguageContext';
import { Business, Category } from '../../types';

// Heavy wizard is only needed after the user asks for it.
const EventWizardModal = React.lazy(() =>
  import('../../components/events/EventWizardModal').then((m) => ({ default: m.EventWizardModal }))
);

export const HomePage: React.FC = () => {
  const { language } = useTranslation();
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());

  // Interactive Budget Estimator state
  const [estEventType, setEstEventType] = useState<'wedding' | 'birthday' | 'corporate' | 'party'>('wedding');
  const [estGuests, setEstGuests] = useState<number>(80);

  // How it Works Persona View
  const [howItWorksMode, setHowItWorksMode] = useState<'planner' | 'vendor'>('planner');

  // Category filter on featured section
  const [featuredCategory, setFeaturedCategory] = useState<string>('all');

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setBusinesses(storage.getBusinesses());
      setCategories(storage.getCategories());
    });
    return unsub;
  }, []);

  // Budget calculations
  const costPerGuestMap = {
    wedding: 120,
    corporate: 90,
    birthday: 60,
    party: 50,
  };
  const estimatedTotal = estGuests * costPerGuestMap[estEventType];
  const budgetBreakdown = [
    { label: language === 'bg' ? 'Локация & Зала' : 'Venue & Hall', pct: 40, amount: Math.round(estimatedTotal * 0.4) },
    { label: language === 'bg' ? 'Кетъринг & Напитки' : 'Catering & Drinks', pct: 30, amount: Math.round(estimatedTotal * 0.3) },
    { label: language === 'bg' ? 'Фото & Видео' : 'Photo & Video', pct: 15, amount: Math.round(estimatedTotal * 0.15) },
    { label: language === 'bg' ? 'DJ & Музика' : 'DJ & Music', pct: 10, amount: Math.round(estimatedTotal * 0.1) },
    { label: language === 'bg' ? 'Декорация' : 'Decor & Flowers', pct: 5, amount: Math.round(estimatedTotal * 0.05) },
  ];

  const featuredBusinesses = businesses
    .filter((b) => b.featured || b.rating >= 4.8)
    .filter((b) => {
      if (featuredCategory === 'all') return true;
      return b.categoryName.toLowerCase().includes(featuredCategory.toLowerCase());
    });

  const marqueeItems = [
    { icon: Camera, tone: 'cyan' as OrbTone, label: language === 'bg' ? 'Фотография' : 'Photography' },
    { icon: Building2, tone: 'teal' as OrbTone, label: language === 'bg' ? 'Локации & Зали' : 'Venues & Halls' },
    { icon: Music, tone: 'violet' as OrbTone, label: language === 'bg' ? 'DJ & Музика' : 'DJs & Music' },
    { icon: Utensils, tone: 'amber' as OrbTone, label: language === 'bg' ? 'Кетъринг' : 'Catering' },
    { icon: Sparkles, tone: 'rose' as OrbTone, label: language === 'bg' ? 'Декорация' : 'Decor & Flowers' },
    { icon: ShieldCheck, tone: 'emerald' as OrbTone, label: language === 'bg' ? 'Ескроу защита' : 'Escrow Protection' },
    { icon: BadgeCheck, tone: 'indigo' as OrbTone, label: language === 'bg' ? 'Проверени партньори' : 'Verified Partners' },
    { icon: Calculator, tone: 'cyan' as OrbTone, label: language === 'bg' ? 'Бюджетен калкулатор' : 'Budget Estimator' },
  ];

  const plannerSteps = [
    {
      step: '01',
      title: language === 'bg' ? 'Открийте или пуснете запитване' : 'Discover or Broadcast',
      desc:
        language === 'bg'
          ? 'Филтрирайте каталога по град, дата и бюджет или пуснете едно общо запитване до всички изпълнители.'
          : 'Filter our verified directory by city, date, and budget or broadcast a single quote request.',
      icon: Search,
      tone: 'cyan' as OrbTone,
      color: '#0EA5E9',
    },
    {
      step: '02',
      title: language === 'bg' ? 'Сравнете оферти и чатете' : 'Compare Custom Quotes',
      desc:
        language === 'bg'
          ? 'Получавате персонални ценови предложения. Сравнявате пакети, четете отзиви и уточнявате детайли в директен чат.'
          : 'Receive tailored pricing proposals, compare inclusions side-by-side, and chat directly with pros.',
      icon: MessageSquare,
      tone: 'violet' as OrbTone,
      color: '#6366F1',
    },
    {
      step: '03',
      title: language === 'bg' ? 'Резервирайте с Ескроу защита' : 'Book with Escrow Protection',
      desc:
        language === 'bg'
          ? 'Плащате гарантирано капаро онлайн. Парите ви са сигурни до успешното провеждане на събитието.'
          : 'Confirm your date with safe online escrow deposit. Your funds are secured until the event is fulfilled.',
      icon: ShieldCheck,
      tone: 'emerald' as OrbTone,
      color: '#10B981',
    },
  ];

  const vendorSteps = [
    {
      step: '01',
      title: language === 'bg' ? 'Създайте фирмен профил' : 'Create Business Profile',
      desc:
        language === 'bg'
          ? 'Качете снимки, опишете пакетите си, посочете локация, радиус и цени за секунди.'
          : 'Showcase your portfolio, define packages, set service radius and starting prices in minutes.',
      icon: Briefcase,
      tone: 'cyan' as OrbTone,
      color: '#0EA5E9',
    },
    {
      step: '02',
      title: language === 'bg' ? 'Получавайте реални запитвания' : 'Receive Qualified Leads',
      desc:
        language === 'bg'
          ? 'Клиенти ви намират директно или отговаряте на публични запитвания с готови бюджети.'
          : 'Get booked directly or respond to qualified planner requests with confirmed budgets.',
      icon: TrendingUp,
      tone: 'violet' as OrbTone,
      color: '#6366F1',
    },
    {
      step: '03',
      title: language === 'bg' ? 'Гарантирани плащания' : 'Guaranteed Payouts',
      desc:
        language === 'bg'
          ? 'Резервациите са подкрепени с капаро. Без неплатени дати и без загубено време.'
          : 'Every confirmed booking is locked with client deposit. Never suffer last-minute cancellations.',
      icon: Award,
      tone: 'emerald' as OrbTone,
      color: '#10B981',
    },
  ];

  const activeSteps = howItWorksMode === 'planner' ? plannerSteps : vendorSteps;

  const testimonials = [
    {
      name: 'Елена и Георги Димитрови',
      event: language === 'bg' ? 'Сватба в София (120 гости)' : 'Wedding in Sofia (120 guests)',
      comment:
        language === 'bg'
          ? 'Намерихме фотографа и DJ-я си през Eventor само за 2 дни! Защитеното капаро ни даде невероятно спокойствие. Препоръчваме с две ръце!'
          : 'We found our wedding photographer and DJ in just 2 days! The escrow deposit gave us complete peace of mind.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      highlight: false,
    },
    {
      name: 'Борис Николов',
      event: language === 'bg' ? 'Годишен Корпоративен Гала Банкет' : 'Annual Corporate Gala',
      comment:
        language === 'bg'
          ? 'Пуснахме едно запитване и получихме 5 детайлни ценови оферти от водещи кетъринг агенции. Спестихме дни от разговори по телефона.'
          : 'Broadcasted one request and received 5 comprehensive catering proposals with full menu pricing. Saved days of phone calls.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      highlight: true,
    },
    {
      name: 'Силвия Тодорова',
      event: language === 'bg' ? 'Юбилей и Парти (70 гости)' : 'Jubilee & Birthday Party (70 guests)',
      comment:
        language === 'bg'
          ? 'Калкулаторът за бюджет ни насочи точно в целта. Намерихме великолепна зала и водещ, които надминаха очакванията ни.'
          : 'The budget estimator helped us stay on track. We booked a stunning venue and host that completely exceeded our expectations.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden">
      {/* Event Wizard Modal (lazy: loaded on first open) */}
      {isWizardOpen && (
        <React.Suspense fallback={null}>
          <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
        </React.Suspense>
      )}

      {/* ========================================================================= */}
      {/* 1. HERO — AURORA MESH, BENTO VISUAL & COMMAND SEARCH                     */}
      {/* ========================================================================= */}
      <section className="relative pt-10 pb-16 lg:pt-16 lg:pb-24 overflow-hidden bg-gradient-to-b from-white via-cyan-50/40 to-slate-50">
        {/* Layered ambient decor */}
        <div className="ep-hero-grid" aria-hidden="true" />
        <div className="ep-aurora ep-aurora-slow top-[-6rem] left-1/3 w-[38rem] h-[24rem] bg-cyan-400/25" aria-hidden="true" />
        <div className="ep-aurora top-[8rem] right-[-8rem] w-[26rem] h-[26rem] bg-indigo-400/20" aria-hidden="true" style={{ animationDelay: '-9s' }} />
        <div className="ep-aurora ep-aurora-slow bottom-[-10rem] left-[-8rem] w-[24rem] h-[24rem] bg-teal-300/25" aria-hidden="true" style={{ animationDelay: '-4s' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center mb-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 text-center lg:text-left"
            >
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-cyan-200/70 text-cyan-900 text-xs font-bold mb-6 shadow-sm shadow-cyan-900/5">
                <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center shadow-sm">
                  <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-white" />
                </span>
                <span>
                  {language === 'bg'
                    ? 'Събития в цяла България'
                    : 'Event planning across Bulgaria'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black text-slate-900 tracking-tight leading-[1.08] mb-6">
                {language === 'bg' ? (
                  <>
                    Планирайте събития с{' '}
                    <span className="ep-text-gradient">най-добрите изпълнители.</span>
                  </>
                ) : (
                  <>
                    Plan memorable events with{' '}
                    <span className="ep-text-gradient">top verified pros.</span>
                  </>
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
                {language === 'bg'
                  ? 'Открийте фотографи, DJ, зали и кетъринг. Сравнете оферти, обсъдете детайлите и резервирайте на едно място.'
                  : 'Find photographers, DJs, venues and caterers. Compare quotes, chat with providers and book in one place.'}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 mb-8">
                <button
                  type="button"
                  onClick={() => setIsWizardOpen(true)}
                  className="btn-primary-modern group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
                >
                  <AnimatedIcon icon={CalendarHeart} size="md" animation="hover" />
                  <span>{language === 'bg' ? 'Започни безплатно планиране' : 'Start Free Planning'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                <Link
                  to="/businesses"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-bold text-sm sm:text-base text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all border border-slate-200/90 shadow-sm"
                >
                  <AnimatedIcon icon={Building2} size="sm" animation="hover" className="text-cyan-600" />
                  <span>{language === 'bg' ? 'Разгледай каталог' : 'Browse Directory'}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-xs font-semibold text-slate-600 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <IconOrb icon={ShieldCheck} tone="emerald" size="xs" animation="none" />
                  <span>{language === 'bg' ? '100% Ескроу защита' : '100% Escrow Protection'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <IconOrb icon={Star} tone="amber" size="xs" animation="none" />
                  <span>
                    {language === 'bg' ? 'Клиентски отзиви' : 'Customer reviews'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <IconOrb icon={CheckCircle2} tone="cyan" size="xs" animation="none" />
                  <span>{language === 'bg' ? 'Без такса за клиенти' : 'Free for event planners'}</span>
                </div>
              </div>
            </motion.div>

            {/* Right Bento Visual Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Floating Decorative Orb */}
                <div className="ep-aurora top-6 -left-10 w-40 h-40 bg-teal-300/40" aria-hidden="true" />

                {/* Main Hero Photo Card */}
                <Link to="/businesses?category=Photography" className="block relative rounded-[2rem] overflow-hidden shadow-2xl shadow-cyan-950/25 border border-white/60 bg-slate-900 group ep-img-zoom">
                  <img
                    src="/celebration.jpg"
                    alt={language === 'bg' ? 'Сватбена фотография на открито' : 'Wedding sunset photoshoot'}
                    width={900}
                    height={520}
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-64 sm:h-[440px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-transparent" />

                  <div className="absolute bottom-6 sm:bottom-14 left-6 right-6 text-white">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-cyan-500 to-teal-400 text-white mb-2 shadow-md">
                      <AnimatedIcon icon={Sparkles} size="xs" animation="glow" />
                      {language === 'bg' ? 'Сватби' : 'Weddings'}
                    </span>
                    <h3 className="font-extrabold text-xl text-white mb-1 flex items-center justify-between">
                      {language === 'bg' ? 'Сватбена фотография' : 'Wedding photography'}
                      <ArrowRight className="transition-transform group-hover:translate-x-1" />
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-cyan-300" />
                      {language === 'bg' ? 'София, Пловдив, Варна и цяла България' : 'Sofia, Plovdiv, Varna & all Bulgaria'}
                    </p>
                  </div>
                </Link>

                <a href="#featured" className="ep-glass ep-float-slow absolute -top-6 -right-3 sm:-right-6 hidden sm:flex items-center gap-3 p-3.5 pr-5 rounded-2xl z-20">
                  <IconOrb icon={Star} tone="amber" size="md" animation="pop" />
                  <div>
                    <div className="text-sm font-black text-slate-900 leading-none">{language === 'bg' ? 'Препоръчани' : 'Featured'}</div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {language === 'bg' ? 'Виж изпълнителите' : 'Explore professionals'}
                    </div>
                  </div>
                </a>

                {/* Floating Glass Card: Escrow (Bottom Left) */}
                <div className="ep-glass ep-float-reverse absolute -bottom-7 -left-3 sm:-left-8 hidden sm:flex items-center gap-3 p-3.5 pr-5 rounded-2xl z-20">
                  <IconOrb icon={ShieldCheck} tone="emerald" size="md" animation="glow" pulse />
                  <div>
                    <div className="text-sm font-black text-slate-900 leading-none">
                      {language === 'bg' ? 'Защитено Капаро' : 'Escrow Protected'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {language === 'bg' ? '100% сигурност до събитието' : 'Protected until event delivery'}
                    </div>
                  </div>
                </div>

                <a href="#budget" className="ep-glass absolute -bottom-5 right-4 hidden sm:flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-cyan-900 hover:text-cyan-700">
                  <AnimatedIcon icon={Calculator} animation="hover" size="sm" />
                  {language === 'bg' ? 'Бюджет' : 'Budget'}
                </a>
              </div>
            </motion.div>
          </div>

          {/* Floating Command Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="pt-2"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. INFINITE CATEGORY MARQUEE                                             */}
      {/* ========================================================================= */}
      <section className="relative py-5 bg-white border-y border-slate-200/70 overflow-hidden">
        <div className="ep-marquee" aria-hidden="true">
          <div className="ep-marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="flex items-center gap-2.5 px-3 shrink-0"
              >
                <IconOrb icon={item.icon} tone={item.tone} size="xs" animation="none" />
                <span className="text-xs font-bold text-slate-600 whitespace-nowrap">{item.label}</span>
                <Sparkles className="w-3 h-3 text-slate-300 ml-3" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE EVENT BUDGET ESTIMATOR (DARK FLOWING WIDGET)              */}
      {/* ========================================================================= */}
      <section id="budget" className="scroll-mt-20 py-16 sm:py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative rounded-[2.25rem] p-6 sm:p-10 lg:p-12 text-white overflow-hidden bg-gradient-to-br from-slate-950 via-[#0A192F] to-slate-900 shadow-2xl shadow-slate-950/30 ring-1 ring-white/10">
              {/* Aurora glow + grid */}
              <div className="ep-hero-grid ep-hero-grid-dark" aria-hidden="true" />
              <div className="ep-aurora top-[-10rem] right-[-6rem] w-[30rem] h-[30rem] bg-cyan-500/25" aria-hidden="true" />
              <div className="ep-aurora ep-aurora-slow bottom-[-12rem] left-[-6rem] w-[26rem] h-[26rem] bg-indigo-500/20" aria-hidden="true" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
                {/* Left Column: Controls */}
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <IconOrb icon={Calculator} tone="cyan" size="lg" animation="float" pulse className="ring-1 ring-white/15" />
                      <span className="ep-chip !bg-white/10 !border-white/15 text-cyan-200">
                        <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-cyan-300" />
                        {language === 'bg' ? 'Интерактивен калкулатор' : 'Interactive Estimator'}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight mb-2.5">
                      {language === 'bg'
                        ? 'Пресметнете ориентировъчен бюджет за секунди'
                        : 'Estimate your event budget in seconds'}
                    </h2>
                    <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
                      {language === 'bg'
                        ? 'Изберете тип събитие и брой гости, за да видите реално разпределение на разходите по ключови пера.'
                        : 'Select event type and guest count to see a realistic budget breakdown across key categories.'}
                    </p>
                  </div>

                  {/* Event Type Switcher */}
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
                      {language === 'bg' ? 'Тип събитие' : 'Event Type'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'wedding', label: language === 'bg' ? 'Сватба' : 'Wedding', icon: Sparkles },
                        { id: 'corporate', label: language === 'bg' ? 'Корпоративно' : 'Corporate', icon: Briefcase },
                        { id: 'birthday', label: language === 'bg' ? 'Рожден ден' : 'Birthday', icon: Award },
                        { id: 'party', label: language === 'bg' ? 'Парти' : 'Party', icon: Zap },
                      ].map((t) => {
                        const TypeIcon = t.icon;
                        const active = estEventType === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setEstEventType(t.id as any)}
                            className={`group flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-cyan-400 to-teal-300 text-slate-950 shadow-lg shadow-cyan-500/25 scale-[1.02]'
                                : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                            }`}
                          >
                            <AnimatedIcon icon={TypeIcon} size="xs" animation={active ? 'pop' : 'hover'} />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Guests Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        {language === 'bg' ? 'Брой гости' : 'Guest Count'}
                      </label>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/25 text-sm font-black text-cyan-300">
                        <Users className="w-3.5 h-3.5" />
                        {estGuests} {language === 'bg' ? 'души' : 'guests'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="350"
                      step="5"
                      value={estGuests}
                      onChange={(e) => setEstGuests(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      aria-label={language === 'bg' ? 'Брой гости' : 'Guest count'}
                    />
                    <div className="flex justify-between text-[11px] text-slate-500 font-bold mt-1.5">
                      <span>15</span>
                      <span>100</span>
                      <span>350+</span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Dynamic Breakdown Card */}
                <div className="lg:col-span-6 ep-glass-dark rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-5 border-b border-white/10">
                    <div>
                      <span className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                        <AnimatedIcon icon={TrendingUp} size="xs" animation="glow" className="text-cyan-400" />
                        {language === 'bg' ? 'Ориентировъчен общ бюджет' : 'Estimated Total Budget'}
                      </span>
                      <span className="block mt-1.5 text-4xl sm:text-5xl font-black text-white tracking-tight font-mono">
                        €{estimatedTotal.toLocaleString()}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                      ~€{costPerGuestMap[estEventType]} / {language === 'bg' ? 'гост' : 'guest'}
                    </span>
                  </div>

                  {/* Breakdown List */}
                  <div className="space-y-4 mb-7">
                    {budgetBreakdown.map((item, idx) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-300 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            {item.label}
                          </span>
                          <span className="text-white font-bold">
                            €{item.amount.toLocaleString()}{' '}
                            <span className="text-slate-400 font-medium">({item.pct}%)</span>
                          </span>
                        </div>
                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 transition-all duration-700 ease-out"
                            style={{ width: `${item.pct}%`, transitionDelay: `${idx * 60}ms` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <Link
                    to={`/businesses?maxPrice=${estimatedTotal}`}
                    className="group w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 hover:from-cyan-200 hover:to-emerald-200 active:scale-[0.99] transition-all shadow-xl shadow-cyan-500/20"
                  >
                    <AnimatedIcon icon={Sparkles} size="sm" animation="glow" />
                    <span>{language === 'bg' ? 'Намери изпълнители за този бюджет' : 'Find Providers For This Budget'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. POPULAR SERVICE CATEGORIES GRID                                       */}
      {/* ========================================================================= */}
      <section className="relative py-16 sm:py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow={language === 'bg' ? 'Каталог на услугите' : 'Services Directory'}
              icon={Building2}
              tone="cyan"
              title={language === 'bg' ? 'Популярни категории' : 'Popular Categories'}
              description={
                language === 'bg'
                  ? 'Открийте доказани специалисти с портфолио, реални клиентски отзиви и прозрачни цени.'
                  : 'Discover vetted specialists with proven portfolios, client reviews, and transparent starting prices.'
              }
              action={
                <Link
                  to="/businesses"
                  className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200"
                >
                  <span>{language === 'bg' ? 'Виж всички категории' : 'View All Categories'}</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
              className="mb-10"
            />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.slice(0, 8).map((cat, idx) => (
              <Reveal key={cat.id} delay={Math.min(idx, 5) * 60}>
                <CategoryCard category={cat} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. HOW IT WORKS (CONNECTED FLOW WITH PERSONA TOGGLE)                     */}
      {/* ========================================================================= */}
      <section className="relative py-16 sm:py-20 overflow-hidden">
        <div className="ep-mesh absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="ep-chip text-indigo-700 mb-3">
                <AnimatedIcon icon={Zap} size="xs" animation="glow" className="text-indigo-500" />
                {language === 'bg' ? 'Бързо, лесно & прозрачно' : 'Quick, Easy & Transparent'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
                {language === 'bg' ? 'Как работи Eventor?' : 'How Does Eventor Work?'}
              </h2>
              <p className="text-slate-500 text-sm sm:text-base mb-7 leading-relaxed">
                {language === 'bg'
                  ? 'Платформата, която обединява организатори и изпълнители в сигурна дигитална среда.'
                  : 'The smart ecosystem connecting event hosts and service providers in a secure environment.'}
              </p>

              {/* Persona Switch Pills */}
              <div className="inline-flex p-1.5 bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm">
                <button
                  type="button"
                  onClick={() => setHowItWorksMode('planner')}
                  className={`flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    howItWorksMode === 'planner'
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <CalendarHeart className={`w-3.5 h-3.5 ${howItWorksMode === 'planner' ? 'text-cyan-300' : ''}`} />
                  {language === 'bg' ? 'За Организатори' : 'For Event Hosts'}
                </button>
                <button
                  type="button"
                  onClick={() => setHowItWorksMode('vendor')}
                  className={`flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    howItWorksMode === 'vendor'
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Briefcase className={`w-3.5 h-3.5 ${howItWorksMode === 'vendor' ? 'text-teal-300' : ''}`} />
                  {language === 'bg' ? 'За Изпълнители' : 'For Businesses'}
                </button>
              </div>
            </div>
          </Reveal>

          {/* Connected Flow Steps */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7">
            {/* Animated flow connector behind cards on desktop */}
            <div className="hidden md:block absolute top-[4.25rem] left-[16%] right-[16%] ep-dashed-flow" aria-hidden="true" />

            {activeSteps.map((s, idx) => {
              const StepIcon = s.icon;
              return (
                <Reveal key={`${howItWorksMode}-${s.step}`} delay={idx * 110}>
                  <div className="ep-card ep-card-sheen group relative p-7 sm:p-8 h-full">
                    <div className="flex items-center justify-between mb-6">
                      <IconOrb icon={StepIcon} tone={s.tone} size="lg" animation="float" pulse />
                      <span className="text-4xl font-black text-slate-100 group-hover:text-cyan-100/80 transition-colors font-mono">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 mb-2 group-hover:text-cyan-800 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. FEATURED PROFESSIONALS SHOWCASE                                        */}
      {/* ========================================================================= */}
      <section id="featured" className="scroll-mt-20 relative py-16 sm:py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow={language === 'bg' ? '★ Най-високо оценени в България' : '★ Top Rated In Bulgaria'}
              icon={Star}
              tone="amber"
              title={language === 'bg' ? 'Препоръчани професионалисти' : 'Featured Event Professionals'}
              description={
                language === 'bg'
                  ? 'Проверени изпълнители с доказан опит и безупречна репутация на събития.'
                  : 'Vetted vendors with exceptional ratings, punctuality, and proven event success.'
              }
              action={
                <Link
                  to="/businesses"
                  className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200"
                >
                  <span>{language === 'bg' ? 'Виж всички изпълнители' : 'Explore All Providers'}</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
              className="mb-7"
            />
          </Reveal>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7 no-scrollbar">
            {[
              { id: 'all', label: language === 'bg' ? 'Всички' : 'All', icon: Sparkles },
              { id: 'photo', label: language === 'bg' ? 'Фотография' : 'Photography', icon: Camera },
              { id: 'dj', label: language === 'bg' ? 'DJ & Музика' : 'DJs & Music', icon: Music },
              { id: 'venue', label: language === 'bg' ? 'Локации' : 'Venues', icon: Building2 },
              { id: 'cater', label: language === 'bg' ? 'Кетъринг' : 'Catering', icon: Utensils },
            ].map((f) => {
              const ChipIcon = f.icon;
              const active = featuredCategory === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFeaturedCategory(f.id)}
                  className={`ep-pill-tab shrink-0 ${
                    active ? 'ep-pill-tab-active' : 'ep-pill-tab-idle'
                  }`}
                >
                  <AnimatedIcon icon={ChipIcon} size="xs" animation={active ? 'glow' : 'hover'} />
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          {!featuredBusinesses.length && (
            <Link to="/businesses" className="ep-panel-heading flex items-center justify-between font-bold text-cyan-800">
              {language === 'bg' ? 'Разгледай всички изпълнители' : 'Browse all providers'}
              <ArrowRight />
            </Link>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {featuredBusinesses.slice(0, 4).map((biz, idx) => (
              <Reveal key={biz.id} delay={idx * 70} className="h-full">
                <BusinessCard business={biz} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. SOCIAL PROOF & VERIFIED CLIENT STORIES                                 */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 relative overflow-hidden">
        <div className="ep-aurora top-10 right-[-10rem] w-[26rem] h-[26rem] bg-teal-300/20" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Reveal>
            <div className="text-center max-w-xl mx-auto mb-11">
              <span className="ep-chip text-emerald-700 mb-3">
                <AnimatedIcon icon={ShieldCheck} size="xs" animation="glow" className="text-emerald-600" />
                {language === 'bg' ? '100% Истински отзиви' : '100% Verified Feedback'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-2.5">
                {language === 'bg' ? 'Истории от щастливи организатори' : 'Stories from Happy Event Hosts'}
              </h2>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                {language === 'bg'
                  ? 'Вижте какво споделят клиентите след своите сватби, рождени дни и фирмени събития.'
                  : 'Real testimonials submitted after confirmed bookings across Bulgaria.'}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {testimonials.map((t, idx) => (
              <Reveal key={t.name} delay={idx * 90}>
                <div
                  className={`relative h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                    t.highlight
                      ? 'ep-gradient-border bg-white shadow-xl'
                      : 'bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-cyan-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-50 to-teal-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
                        <Quote className="w-4 h-4 fill-cyan-600/20" />
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed mb-6">"{t.comment}"</p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <img
                      src={t.avatar}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate flex items-center gap-1">
                        {t.name}
                        <BadgeCheck className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                      </div>
                      <div className="text-xs text-slate-500 truncate">{t.event}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. HIGH-IMPACT VENDOR ONBOARDING BENTO BANNER                             */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative rounded-[2.25rem] p-8 sm:p-12 text-white overflow-hidden bg-gradient-to-br from-slate-950 via-[#0A192F] to-cyan-950 border border-white/10 shadow-2xl shadow-slate-950/30">
              <div className="ep-hero-grid ep-hero-grid-dark" aria-hidden="true" />
              <div className="ep-aurora bottom-[-14rem] right-[-8rem] w-[34rem] h-[34rem] bg-cyan-500/25" aria-hidden="true" />
              <div className="ep-aurora ep-aurora-slow top-[-12rem] left-[-6rem] w-[26rem] h-[26rem] bg-indigo-500/20" aria-hidden="true" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-3 mb-4">
                    <IconOrb icon={Briefcase} tone="cyan" size="lg" animation="float" pulse className="ring-1 ring-white/15" />
                    <span className="ep-chip !bg-cyan-500/15 !border-cyan-400/30 text-cyan-200">
                      <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-cyan-300" />
                      {language === 'bg' ? 'За професионалисти & фирми' : 'For Professionals & Businesses'}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4 leading-tight">
                    {language === 'bg'
                      ? 'Развийте своя бизнес за събития с Eventor'
                      : 'Grow Your Event Services Business With Eventor'}
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mb-6">
                    {language === 'bg'
                      ? 'Присъединете се към водещите фотографи, DJ, локации и кетъринг компании в България. 0% комисионна за първите 30 дни, директни запитвания и сигурни плащания.'
                      : 'Join Bulgaria’s top event vendors. Enjoy 0% platform fees for your first 30 days, verified leads, and guaranteed escrow deposit payouts.'}
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-xs font-bold text-slate-300">
                    <div className="flex items-center gap-2">
                      <IconOrb icon={CheckCircle2} tone="emerald" size="xs" animation="none" />
                      <span>{language === 'bg' ? '0% комисионна първите 30 дни' : '0% fees for 30 days'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconOrb icon={Zap} tone="amber" size="xs" animation="none" />
                      <span>{language === 'bg' ? 'Директни запитвания' : 'Direct qualified inquiries'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconOrb icon={ShieldCheck} tone="cyan" size="xs" animation="none" />
                      <span>{language === 'bg' ? 'Гарантирано капаро' : 'Guaranteed escrow deposits'}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center lg:items-stretch">
                  <Link
                    to="/register"
                    className="group inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 hover:from-cyan-200 hover:to-emerald-200 active:scale-[0.98] transition-all shadow-lg shadow-cyan-500/25"
                  >
                    <AnimatedIcon icon={Briefcase} size="sm" animation="hover" />
                    <span>{language === 'bg' ? 'Регистрирай своя бизнес' : 'List Your Business'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm text-white bg-white/10 hover:bg-white/20 active:scale-[0.98] transition border border-white/15"
                  >
                    <AnimatedIcon icon={Clock} size="sm" animation="hover" className="text-cyan-300" />
                    <span>{language === 'bg' ? 'Виж планове & цени' : 'View Plans & Pricing'}</span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
