import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { CategoryCard } from '../../components/marketplace/CategoryCard';
import { SearchBar } from '../../components/marketplace/SearchBar';
import { useTranslation } from '../../i18n/LanguageContext';
import { Business, Category } from '../../types';

// Heavy wizard is only needed after the user asks for it.
const EventWizardModal = React.lazy(() =>
  import('../../components/events/EventWizardModal').then((m) => ({ default: m.EventWizardModal }))
);

export const HomePage: React.FC = () => {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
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

  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden">
      {/* Event Wizard Modal (lazy: loaded on first open) */}
      {isWizardOpen && (
        <React.Suspense fallback={null}>
          <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
        </React.Suspense>
      )}

      {/* ========================================================================= */}
      {/* 1. HERO SECTION WITH AMBIENT GLOW & COMMAND SEARCH                        */}
      {/* ========================================================================= */}
      <section className="relative pt-10 pb-20 lg:pt-16 lg:pb-28 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100">
        {/* Ambient Glow Mesh Orbs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[750px] h-[380px] bg-gradient-to-tr from-cyan-400/20 via-teal-300/15 to-indigo-400/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute -top-10 -right-20 w-[400px] h-[400px] bg-cyan-500/10 blur-[90px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 text-center lg:text-left"
            >
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-50/90 border border-cyan-200 text-cyan-800 text-xs font-bold mb-6 shadow-xs">
                <Sparkles className="w-4 h-4 text-cyan-600 animate-pulse" />
                <span>
                  {language === 'bg'
                    ? '✨ #1 Интелигентна екосистема за събития в България'
                    : "✨ Bulgaria's #1 Smart Event Marketplace"}
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12] mb-6">
                {language === 'bg' ? (
                  <>
                    Планирайте събития с <br className="hidden sm:inline" />
                    <span className="bg-gradient-to-r from-cyan-600 via-teal-500 to-indigo-600 bg-clip-text text-transparent">
                      най-добрите изпълнители.
                    </span>
                  </>
                ) : (
                  <>
                    Plan memorable events with <br className="hidden sm:inline" />
                    <span className="bg-gradient-to-r from-cyan-600 via-teal-500 to-indigo-600 bg-clip-text text-transparent">
                      top verified pros.
                    </span>
                  </>
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
                {language === 'bg'
                  ? 'Свързваме организатори с проверени фотографи, DJ, локации, кетъринг и декоратори в цяла България. Сравнявайте оферти, резервирайте сигурно с ескроу защита.'
                  : 'Connect with verified photographers, DJs, venues, catering, and decor across Bulgaria. Compare custom quotes and book safely with escrow deposit protection.'}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                <button
                  type="button"
                  onClick={() => setIsWizardOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-extrabold text-base text-white bg-gradient-to-r from-cyan-600 via-cyan-500 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition-all shadow-xl shadow-cyan-600/25 cursor-pointer"
                >
                  <CalendarHeart className="w-5 h-5" />
                  <span>{language === 'bg' ? 'Започни безплатно планиране' : 'Start Free Planning'}</span>
                </button>

                <Link
                  to="/businesses"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-bold text-base text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all border border-slate-200/80 shadow-sm"
                >
                  <span>{language === 'bg' ? 'Разгледай каталог' : 'Browse Directory'}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center lg:justify-start gap-6 text-xs font-semibold text-slate-500 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'bg' ? '100% Ескроу защита' : '100% Escrow Protection'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>
                    <strong>4.95/5</strong> {language === 'bg' ? 'Средна оценка' : 'Average Rating'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                  <span>{language === 'bg' ? '0 лв. такса за клиенти' : 'Free for event planners'}</span>
                </div>
              </div>
            </motion.div>

            {/* Right Bento Visual Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Hero Photo Card */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-slate-300/60 border border-slate-200/80 bg-slate-900 group">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80"
                    alt="Wedding sunset photoshoot"
                    width={800}
                    height={400}
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/90 text-white mb-2">
                      <Sparkles className="w-3 h-3" />
                      {language === 'bg' ? 'Препоръчан за Сватби' : 'Wedding Pick'}
                    </span>
                    <h3 className="font-extrabold text-lg text-white mb-1">
                      {language === 'bg' ? 'Сватбена фотография и кинематография' : 'Fine Art Wedding Photography'}
                    </h3>
                    <p className="text-xs text-slate-300">
                      {language === 'bg' ? 'София, Пловдив, Варна и цяла България' : 'Sofia, Plovdiv, Varna & all Bulgaria'}
                    </p>
                  </div>
                </div>

                {/* Floating Social Proof Badge (Top Right) */}
                <div className="absolute -top-6 -right-6 hidden sm:flex items-center gap-3 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/80 z-20">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500">
                    <Star className="w-5 h-5 fill-amber-500" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">4.95 / 5.0 Rating</div>
                    <div className="text-[11px] text-slate-500">
                      {language === 'bg' ? '1,400+ проверени отзива' : '1,400+ verified reviews'}
                    </div>
                  </div>
                </div>

                {/* Floating Escrow Chip (Bottom Left) */}
                <div className="absolute -bottom-6 -left-6 hidden sm:flex items-center gap-3 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/80 z-20">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">
                      {language === 'bg' ? 'Защитено Капаро' : 'Escrow Protected'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {language === 'bg' ? '100% сигурност до събитието' : 'Protected until event delivery'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Floating Command Search Bar */}
          <div className="pt-4">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. INTERACTIVE EVENT BUDGET ESTIMATOR WIDGET (10-SECOND PREVIEW)          */}
      {/* ========================================================================= */}
      <section className="py-14 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-[#0A192F] rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left Column: Controls */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 mb-3">
                    <Calculator className="w-3.5 h-3.5" />
                    {language === 'bg' ? 'Интерактивен калкулатор' : 'Interactive Estimator'}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
                    {language === 'bg'
                      ? 'Пресметнете ориентировъчен бюджет за секунди'
                      : 'Estimate your event budget in seconds'}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {language === 'bg'
                      ? 'Изберете тип събитие и брой гости, за да видите реално разпределение на разходите по ключови пера.'
                      : 'Select event type and guest count to see a realistic budget breakdown across key categories.'}
                  </p>
                </div>

                {/* Event Type Switcher */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {language === 'bg' ? 'Тип събитие' : 'Event Type'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'wedding', label: language === 'bg' ? 'Сватба' : 'Wedding' },
                      { id: 'corporate', label: language === 'bg' ? 'Корпоративно' : 'Corporate' },
                      { id: 'birthday', label: language === 'bg' ? 'Рожден ден' : 'Birthday' },
                      { id: 'party', label: language === 'bg' ? 'Парти' : 'Party' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEstEventType(t.id as any)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          estEventType === t.id
                            ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 shadow-md'
                            : 'bg-white/10 hover:bg-white/15 text-slate-300 border border-white/10'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guests Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {language === 'bg' ? 'Брой гости' : 'Guest Count'}
                    </label>
                    <span className="text-lg font-black text-cyan-400">{estGuests} души</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="350"
                    step="5"
                    value={estGuests}
                    onChange={(e) => setEstGuests(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 font-bold mt-1">
                    <span>15 гости</span>
                    <span>100 гости</span>
                    <span>350+ гости</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Breakdown Card */}
              <div className="lg:col-span-6 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-sm">
                <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-white/10">
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {language === 'bg' ? 'Ориентировъчен общ бюджет' : 'Estimated Total Budget'}
                    </span>
                    <span className="text-3xl sm:text-4xl font-black text-white">
                      €{estimatedTotal.toLocaleString()}
                    </span>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    ~€{costPerGuestMap[estEventType]} / {language === 'bg' ? 'гост' : 'guest'}
                  </span>
                </div>

                {/* Breakdown List */}
                <div className="space-y-3 mb-6">
                  {budgetBreakdown.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="text-white font-bold">€{item.amount.toLocaleString()} ({item.pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 rounded-full"
                          style={{ width: `${item.pct * 2.5}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  to={`/businesses?budget=${estimatedTotal > 2000 ? '2000+' : '1000-2000'}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:opacity-95 active:scale-[0.98] transition shadow-lg shadow-cyan-500/20"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>
                    {language === 'bg' ? 'Намери изпълнители за този бюджет' : 'Find Providers For This Budget'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. POPULAR SERVICE CATEGORIES GRID                                        */}
      {/* ========================================================================= */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-2">
                <Building2 className="w-3.5 h-3.5 text-cyan-600" />
                <span>{language === 'bg' ? 'Каталог на услугите' : 'Services Directory'}</span>
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {language === 'bg' ? 'Популярни категории' : 'Popular Categories'}
              </h2>
              <p className="text-slate-500 text-sm mt-1 max-w-xl">
                {language === 'bg'
                  ? 'Открийте доказани специалисти с портфолио, реални клиентски отзиви и прозрачни цени.'
                  : 'Discover vetted specialists with proven portfolios, client reviews, and transparent starting prices.'}
              </p>
            </div>

            <Link
              to="/businesses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200 shrink-0"
            >
              <span>{language === 'bg' ? 'Виж всички категории' : 'View All Categories'}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.slice(0, 8).map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. HOW IT WORKS (BENTO 3-STEP FLOW WITH PERSONA TOGGLE)                   */}
      {/* ========================================================================= */}
      <section className="py-16 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header & Persona Switcher */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-3">
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              <span>{language === 'bg' ? 'Бързо, лесно & прозрачно' : 'Quick, Easy & Transparent'}</span>
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">
              {language === 'bg' ? 'Как работи Eventor?' : 'How Does Eventor Work?'}
            </h2>
            <p className="text-slate-500 text-sm mb-6">
              {language === 'bg'
                ? 'Платформата, която обединява организатори и изпълнители в сигурна дигитална среда.'
                : 'The smart ecosystem connecting event hosts and service providers in a secure environment.'}
            </p>

            {/* Persona Switch Pills */}
            <div className="inline-flex p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/60 shadow-inner">
              <button
                type="button"
                onClick={() => setHowItWorksMode('planner')}
                className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  howItWorksMode === 'planner'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'bg' ? 'За Организатори на събития' : 'For Event Planners & Hosts'}
              </button>
              <button
                type="button"
                onClick={() => setHowItWorksMode('vendor')}
                className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  howItWorksMode === 'vendor'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'bg' ? 'За Изпълнители & Бизнеси' : 'For Businesses & Providers'}
              </button>
            </div>
          </div>

          {/* Bento Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {howItWorksMode === 'planner'
              ? [
                  {
                    step: '01',
                    title: language === 'bg' ? 'Открийте или пуснете запитване' : 'Discover or Broadcast',
                    desc:
                      language === 'bg'
                        ? 'Филтрирайте каталога по град, дата и бюджет или пуснете едно общо запитване до всички изпълнители.'
                        : 'Filter our verified directory by city, date, and budget or broadcast a single quote request.',
                    icon: Camera,
                    gradient: 'from-cyan-500 to-teal-400',
                  },
                  {
                    step: '02',
                    title: language === 'bg' ? 'Сравнете оферти и чатете' : 'Compare Custom Quotes',
                    desc:
                      language === 'bg'
                        ? 'Получавате персонални ценови предложения. Сравнявате пакети, четете отзиви и уточнявате детайли в директен чат.'
                        : 'Receive tailored pricing proposals, compare inclusions side-by-side, and chat directly with pros.',
                    icon: MessageSquare,
                    gradient: 'from-indigo-500 to-cyan-500',
                  },
                  {
                    step: '03',
                    title: language === 'bg' ? 'Резервирайте с Ескроу защита' : 'Book with Escrow Protection',
                    desc:
                      language === 'bg'
                        ? 'Плащате гарантирано капаро онлайн. Парите ви са сигурни до успешното провеждане на събитието.'
                        : 'Confirm your date with safe online escrow deposit. Your funds are secured until the event is fulfilled.',
                    icon: ShieldCheck,
                    gradient: 'from-teal-500 to-emerald-500',
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="relative bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 group"
                  >
                    <span className="absolute top-6 right-6 text-4xl font-black text-slate-100 group-hover:text-cyan-50 transition-colors">
                      {s.step}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${s.gradient} flex items-center justify-center text-white mb-6 shadow-md`}
                    >
                      <s.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                ))
              : [
                  {
                    step: '01',
                    title: language === 'bg' ? 'Създайте фирмен профил' : 'Create Business Profile',
                    desc:
                      language === 'bg'
                        ? 'Качете снимки, опишете пакетите си, посочете локация, радиус и цени за секунди.'
                        : 'Showcase your portfolio, define packages, set service radius and starting prices in minutes.',
                    icon: Briefcase,
                    gradient: 'from-cyan-500 to-teal-400',
                  },
                  {
                    step: '02',
                    title: language === 'bg' ? 'Получавайте реални запитвания' : 'Receive Qualified Leads',
                    desc:
                      language === 'bg'
                        ? 'Клиенти ви намират директно или отговаряте на публични запитвания с готови бюджети.'
                        : 'Get booked directly or respond to qualified planner requests with confirmed budgets.',
                    icon: TrendingUp,
                    gradient: 'from-indigo-500 to-cyan-500',
                  },
                  {
                    step: '03',
                    title: language === 'bg' ? 'Гарантирани плащания' : 'Guaranteed Payouts',
                    desc:
                      language === 'bg'
                        ? 'Резервациите са подкрепени с капаро. Без неплатени дати и без загубено време.'
                        : 'Every confirmed booking is locked with client deposit. Never suffer last-minute cancellations.',
                    icon: Award,
                    gradient: 'from-teal-500 to-emerald-500',
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="relative bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 group"
                  >
                    <span className="absolute top-6 right-6 text-4xl font-black text-slate-100 group-hover:text-cyan-50 transition-colors">
                      {s.step}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${s.gradient} flex items-center justify-center text-white mb-6 shadow-md`}
                    >
                      <s.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FEATURED PROFESSIONALS SHOWCASE                                        */}
      {/* ========================================================================= */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold mb-2">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{language === 'bg' ? '★ Най-високо оценени в България' : '★ Top Rated In Bulgaria'}</span>
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {language === 'bg' ? 'Препоръчани професионалисти' : 'Featured Event Professionals'}
              </h2>
              <p className="text-slate-500 text-sm mt-1 max-w-xl">
                {language === 'bg'
                  ? 'Проверени изпълнители с доказан опит и безупречна репутация на събития.'
                  : 'Vetted vendors with exceptional ratings, punctuality, and proven event success.'}
              </p>
            </div>

            <Link
              to="/businesses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200 shrink-0"
            >
              <span>{language === 'bg' ? 'Виж всички изпълнители' : 'Explore All Providers'}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
            {[
              { id: 'all', label: language === 'bg' ? 'Всички' : 'All' },
              { id: 'photo', label: language === 'bg' ? 'Фотография' : 'Photography' },
              { id: 'dj', label: language === 'bg' ? 'DJ & Музика' : 'DJs & Music' },
              { id: 'venue', label: language === 'bg' ? 'Локации' : 'Venues' },
              { id: 'cater', label: language === 'bg' ? 'Кетъринг' : 'Catering' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFeaturedCategory(f.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  featuredCategory === f.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBusinesses.slice(0, 4).map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. SOCIAL PROOF & VERIFIED CLIENT STORIES                                 */}
      {/* ========================================================================= */}
      <section className="py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{language === 'bg' ? '100% Истински отзиви' : '100% Verified Feedback'}</span>
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
              {language === 'bg' ? 'Истории от щастливи организатори' : 'Stories from Happy Event Hosts'}
            </h2>
            <p className="text-slate-500 text-sm">
              {language === 'bg'
                ? 'Вижте какво споделят клиентите след своите сватби, рождени дни и фирмени събития.'
                : 'Real testimonials submitted after confirmed bookings across Bulgaria.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Елена и Георги Димитрови',
                event: language === 'bg' ? 'Сватба в София (120 гости)' : 'Wedding in Sofia (120 guests)',
                comment:
                  language === 'bg'
                    ? 'Намерихме фотографа и DJ-я си през Eventor само за 2 дни! Защитеното капаро ни даде невероятно спокойствие. Препоръчваме с две ръце!'
                    : 'We found our wedding photographer and DJ in just 2 days! The escrow deposit gave us complete peace of mind.',
                rating: 5,
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              },
              {
                name: 'Борис Николов',
                event: language === 'bg' ? 'Годишен Корпоративен Гала Банкет' : 'Annual Corporate Gala',
                comment:
                  language === 'bg'
                    ? 'Пуснахме едно запитване и получихме 5 детайлни ценови оферти от водещи кетъринг агенции. Спестихме дни от разговори по телефона.'
                    : 'Broadcasted one request and received 5 comprehensive catering proposals with full menu pricing. Saved days of phone calls.',
                rating: 5,
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
              },
              {
                name: 'Силвия Тодорова',
                event: language === 'bg' ? 'Юбилей и Парти (70 гости)' : 'Jubilee & Birthday Party (70 guests)',
                comment:
                  language === 'bg'
                    ? 'Калкулаторът за бюджет ни насочи точно в целта. Намерихме великолепна зала и водещ, които надминаха очакванията ни.'
                    : 'The budget estimator helped us stay on track. We booked a stunning venue and host that completely exceeded our expectations.',
                rating: 5,
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="bg-slate-50 rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed italic mb-6">"{t.comment}"</p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-200/60">
                  <img src={t.avatar} alt="" width={44} height={44} loading="lazy" decoding="async" className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-sm" />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.event}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. HIGH-IMPACT VENDOR ONBOARDING BENTO BANNER                             */}
      {/* ========================================================================= */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden bg-gradient-to-r from-slate-950 via-[#0A192F] to-cyan-950 border border-slate-800 shadow-2xl">
            {/* Background Glow */}
            <div className="absolute -bottom-20 -right-20 w-[500px] h-[500px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-8">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{language === 'bg' ? 'За професионалисти & фирми' : 'For Professionals & Businesses'}</span>
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
                  {language === 'bg'
                    ? 'Развийте своя бизнес за събития с Eventor'
                    : 'Grow Your Event Services Business With Eventor'}
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mb-6">
                  {language === 'bg'
                    ? 'Присъединете се към водещите фотографи, DJ, локации и кетъринг компании в България. 0% комисионна за първите 30 дни, директни запитвания и сигурни плащания.'
                    : 'Join Bulgaria’s top event vendors. Enjoy 0% platform fees for your first 30 days, verified leads, and guaranteed escrow deposit payouts.'}
                </p>

                <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span>{language === 'bg' ? '0% комисионна първите 30 дни' : '0% fees for 30 days'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span>{language === 'bg' ? 'Директни запитвания' : 'Direct qualified inquiries'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span>{language === 'bg' ? 'Гарантирано капаро' : 'Guaranteed escrow deposits'}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center lg:items-end">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-300 hover:from-cyan-300 hover:to-teal-200 active:scale-[0.98] transition shadow-lg shadow-cyan-400/20"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>{language === 'bg' ? 'Регистрирай своя бизнес' : 'List Your Business'}</span>
                </Link>

                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm text-white bg-white/10 hover:bg-white/20 active:scale-[0.98] transition border border-white/20"
                >
                  <span>{language === 'bg' ? 'Виж планове & цени' : 'View Plans & Pricing'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
