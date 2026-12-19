import React, { useState } from 'react';
import { useAvailability } from '../../components/events/Availability';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Share2,
  Star,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Calendar,
  Send,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  Check,
  Zap,
  DollarSign,
  Award,
  Phone,
  Mail,
  Globe,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { RatingStars } from '../../components/common/RatingStars';
import { VerifiedBadge } from '../../components/common/VerifiedBadge';
import { LightboxModal } from '../../components/common/LightboxModal';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { useToast } from '../../components/common/ToastContext';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem, PackageItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

const getCategoryDisplayName = (name: string, lang: string) => {
  if (lang !== 'bg') return name;
  const map: Record<string, string> = {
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
    Decoration: 'Декорация и Цветя',
  };
  return map[name] || name;
};

const BUSINESS_PANEL_SUBPATHS = [
  'dashboard',
  'leads',
  'offers',
  'bookings',
  'calendar',
  'packages',
  'portfolio',
  'settings',
  'reviews',
  'finances',
  'analytics',
  'promotions',
];

export const BusinessDetailPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { slug } = useParams<{ slug: string }>();

  // If slug matches a known business panel subroute, immediately redirect to that panel route
  if (slug && BUSINESS_PANEL_SUBPATHS.includes(slug.toLowerCase())) {
    return <Navigate to={`/business/${slug.toLowerCase()}`} replace />;
  }

  const currentUser = storage.getCurrentUser();
  const business = storage.getBusinessBySlug(slug || '') || storage.getActiveBusiness();
  const reviews = storage.getReviews().filter((r) => r.businessId === business?.id);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'packages' | 'portfolio' | 'reviews' | 'faq'>(()=>new URLSearchParams(location.search).has('event')?'packages':'overview');
  const [portfolioCategory, setPortfolioCategory] = useState<string>('All');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxCaption, setLightboxCaption] = useState<string>('');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(() => storage.getFavorites().includes(business?.id || ''));
  const [selectedPackageForPayPal, setSelectedPackageForPayPal] = useState<PayPalCheckoutItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const events = storage.getEvents().filter(e=>e.customerId===currentUser?.id && e.date>=new Date().toISOString().slice(0,10));
  const [eventId,setEventId]=useState(()=>new URLSearchParams(location.search).get('event')||'');
  const chosen=events.find(e=>e.id===eventId)||events[0];
  const {busy}=useAvailability(chosen?.date||'');
  const unavailable=!!(business && chosen && (busy.has(business.id)||business.blockedDates?.includes(chosen.date)));

  if (!business) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">
          {isBg ? 'Витрината не е намерена' : 'Storefront Not Found'}
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          {isBg
            ? 'Този бизнес профил не съществува или все още не е публикуван.'
            : 'This business storefront does not exist or has not been published yet.'}
        </p>
        <Link
          to="/businesses"
          className="px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-bold shadow-md shadow-cyan-600/20"
        >
          {isBg ? 'Към каталога с изпълнители' : 'Browse Vendors'}
        </Link>
      </div>
    );
  }

  const handleBookPackageWithPayPal = (pkg: PackageItem) => {
    const event = chosen;
    const calculatedDeposit = Math.round(pkg.price * 0.2);
    const calculatedFee = Math.round(pkg.price * 0.02);
    const item: PayPalCheckoutItem = {
      id: `pkg-${pkg.id}`,
      businessId: business.id,
      eventId: event?.id,
      eventTitle: event?.title,
      eventDate: event?.date,
      type: 'PACKAGE_DEPOSIT',
      name: `${pkg.name} — ${business.name}`,
      purchaseDescription: `20% Reservation Deposit: ${business.name} — "${pkg.name}" (${pkg.durationHours}h coverage). Features: ${pkg.features.join(', ')}. Remaining balance settled during event week.`,
      totalPrice: pkg.price,
      depositAmount: calculatedDeposit,
      platformFee: calculatedFee,
      businessName: business.name,
      businessLogo: business.logoImage,
      category: business.categoryName,
    };
    setSelectedPackageForPayPal(item);
  };

  const handlePackagePaymentSuccess = (result: PayPalSuccessResult) => {
    const activeUser = storage.getCurrentUser();
    const userEvents = storage.getEvents();
    const activeEvent = userEvents.find(e => e.id === selectedPackageForPayPal?.eventId);

    if (selectedPackageForPayPal) {
      if (result.status !== 'COMPLETED') storage.createDirectBooking({
        eventId: activeEvent?.id || `event-${Date.now()}`,
        eventTitle: activeEvent?.title || `${business.categoryName} Booking`,
        customerId: activeUser?.id || 'customer-anonymous',
        customerName: activeUser?.name || 'Client',
        customerEmail: activeUser?.email || 'client@eventor.bg',
        businessId: business.id,
        businessName: business.name,
        businessLogo: business.logoImage,
        businessCategory: business.categoryName,
        totalAmount: selectedPackageForPayPal.totalPrice,
        depositAmount: result.depositAmount,
        grossAmount: result.grossAmount ?? result.depositAmount,
        platformFee: result.platformFee,
        netAmount: result.netAmount ?? (result.depositAmount - (result.platformFee ?? 0)),
        eventDate: activeEvent?.date || new Date().toISOString().split('T')[0],
        serviceSummary: selectedPackageForPayPal.name,
        paymentMethod: result.paymentMethod,
        fundingSource: result.fundingSource,
        paypalTransactionId: result.captureId || result.transactionId,
        paypalOrderId: result.orderId,
        paypalCaptureId: result.captureId,
        purchaseDescription: result.purchaseDescription,
        isDemo: result.isDemo,
      });

      showToast(
        result.isDemo
          ? (language === 'bg'
              ? `Демо плащането е симулирано! Резервацията е записана с чакащо капаро от €${result.depositAmount}.`
              : `Demo payment simulated! Booking saved with a pending deposit of €${result.depositAmount}.`)
          : result.paymentMethod === 'CASH'
            ? (language === 'bg'
                ? `Пакетът е резервиран с плащане в брой! Дължимо капаро на място: €${result.depositAmount}.`
                : `Package booked with cash payment! Deposit due in person: €${result.depositAmount}.`)
            : (language === 'bg'
                ? `Пакетът е резервиран с PayPal! Капаро от €${result.depositAmount} е платено.`
                : `Package booked with PayPal! Deposit of €${result.depositAmount} paid.`),
        result.isDemo ? 'info' : 'success'
      );
    }
  };

  const handleToggleFav = () => {
    const next = storage.toggleFavorite(business.id);
    setIsFavorite(next);
    showToast(
      next
        ? language === 'bg' ? `Запазено ${business.name} в любими` : `Saved ${business.name} to favorites`
        : language === 'bg' ? 'Премахнат от любими' : 'Removed from favorites',
      next ? 'success' : 'info'
    );
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business.name,
        text: business.tagline,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast(language === 'bg' ? 'Връзката е копирана в клипборда!' : 'Profile link copied to clipboard!', 'info');
    }
  };

  const portfolioList = business.portfolio || [];
  const portfolioCategories = ['All', ...Array.from(new Set(portfolioList.map((p) => p.category)))];

  const filteredPortfolio = portfolioCategory === 'All'
    ? portfolioList
    : portfolioList.filter((item) => item.category === portfolioCategory);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Business Owner / Admin Preview Banner */}
      {(currentUser?.role === 'ADMIN' || currentUser?.id === business.id || currentUser?.name === business.name) && (
        <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-teal-950 text-white px-4 py-2.5 shadow-md border-b border-cyan-800/40 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-cyan-300">
                {isBg ? 'Режим на предварителен преглед на витрината' : 'Storefront Preview Mode'}
              </span>
              <span className="hidden md:inline text-slate-400">
                — {isBg ? 'Ето как клиентите виждат вашия публичен профил.' : 'This is how potential clients see your public listing.'}
              </span>
            </div>
            <Link
              to="/business"
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition shrink-0 self-start sm:self-auto"
            >
              <span>{isBg ? '← Обратно към Бизнес панела' : '← Back to Business Panel'}</span>
            </Link>
          </div>
        </div>
      )}
      {/* Lightbox Modal */}
      <LightboxModal
        isOpen={!!lightboxImage}
        imageUrl={lightboxImage || ''}
        caption={lightboxCaption}
        onClose={() => setLightboxImage(null)}
      />

      {/* Quote Modal */}
      <RequestQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        targetBusiness={business}
      />

      {/* PayPal Checkout Modal */}
      {selectedPackageForPayPal && (
        <PayPalCheckoutModal
          isOpen={!!selectedPackageForPayPal}
          onClose={() => setSelectedPackageForPayPal(null)}
          customItem={selectedPackageForPayPal}
          onSuccess={handlePackagePaymentSuccess}
        />
      )}

      {/* ========================================================================= */}
      {/* 1. COVER PHOTO BANNER & QUICK ACTIONS                                     */}
      {/* ========================================================================= */}
      <div className="relative h-96 sm:h-[26rem] w-full bg-slate-900 overflow-hidden">
        <img
          src={business.coverImage}
          alt={business.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-black/35" />
        <div className="ep-flow-line absolute inset-x-0 bottom-0" />

        {/* Top Floating Nav */}
        <div className="absolute top-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between z-10">
          <Link
            to="/businesses"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white text-xs font-bold transition border border-white/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'bg' ? 'Всички изпълнители' : 'Back to Directory'}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition border border-white/20 cursor-pointer"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleFav}
              className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition border border-white/20 cursor-pointer ${
                isFavorite ? 'bg-rose-500 text-white' : 'bg-black/40 hover:bg-black/60 text-white'
              }`}
              title="Save to favorites"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'ep-icon-pop fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Hero Overlay */}
        <div className="absolute bottom-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-end justify-between">
          <div className="flex items-end gap-5">
            <img
              src={business.logoImage}
              alt={business.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover ring-4 ring-white shadow-2xl bg-white shrink-0"
            />
            <div className="text-white">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/30">
                  {getCategoryDisplayName(business.categoryName, language)}
                </span>
                {business.verified && <VerifiedBadge />}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {business.name}
              </h1>
              <p className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-300 mt-1">
                <MapPin className="ep-icon-float w-4 h-4 text-rose-400" />
                <span>{business.city}, {language === 'bg' ? 'България' : 'Bulgaria'}</span>
                <span>·</span>
                <span>{business.serviceRadiusKm} {language === 'bg' ? 'км радиус' : 'km radius'}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN LAYOUT: TABS & CONTENT + STICKY SIDEBAR                           */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Left Column (8 cols) */}
          <div className="min-w-0 lg:col-span-8 space-y-6">
            {/* Pill Navigation Tabs */}
            <div className="ep-glass p-2 rounded-3xl flex items-center gap-2 overflow-x-auto">
              {[
                { id: 'overview', label: language === 'bg' ? 'Общ преглед' : 'Overview' },
                { id: 'packages', label: language === 'bg' ? 'Пакети & Цени' : 'Packages & Pricing' },
                { id: 'portfolio', label: language === 'bg' ? 'Портфолио & Снимки' : 'Portfolio' },
                { id: 'reviews', label: `${language === 'bg' ? 'Отзиви' : 'Reviews'} (${reviews.length})` },
                { id: 'faq', label: language === 'bg' ? 'ЧЗВ' : 'FAQ' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  aria-pressed={activeTab === tab.id}
                  className={`ep-pill-tab ${
                    activeTab === tab.id
                      ? 'ep-pill-tab-active'
                      : 'ep-pill-tab-idle'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* About Box */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {language === 'bg' ? 'За нас и нашия стил' : 'About Us & Approach'}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-6">
                    {business.description}
                  </p>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'bg' ? 'Рейтинг' : 'Rating'}
                      </div>
                      <div className="flex items-center gap-1.5 text-lg font-black text-slate-900">
                        <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                        <span>{business.rating}</span>
                        <span className="text-xs text-slate-400 font-semibold">({business.reviewCount})</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'bg' ? 'Цени от' : 'Prices From'}
                      </div>
                      <div className="text-lg font-black text-cyan-600">
                        €{business.startingPrice}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 col-span-2 sm:col-span-1">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'bg' ? 'Опит на събития' : 'Experience'}
                      </div>
                      <div className="text-lg font-black text-slate-900">
                        {business.yearsExperience || 5}+ {language === 'bg' ? 'години' : 'years'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Portfolio Preview */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-slate-900">
                      {language === 'bg' ? 'Избрани кадри от портфолиото' : 'Featured Portfolio'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('portfolio')}
                      className="text-xs font-bold text-cyan-600 hover:underline"
                    >
                      {language === 'bg' ? 'Виж всички' : 'View all'} →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {business.portfolio.slice(0, 4).map((item, idx) => (
                      <div
                        key={idx}
                        className="relative h-32 rounded-2xl overflow-hidden cursor-pointer group bg-slate-100"
                        onClick={() => {
                          setLightboxImage(item.url);
                          setLightboxCaption(item.caption);
                        }}
                      >
                        <img
                          src={item.url}
                          alt={item.caption}
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PACKAGES */}
            {activeTab === 'packages' && (
              <div className="space-y-4">
                {chosen ? <label className="block ep-card p-4 text-sm font-bold">{isBg?'Събитие за резервация':'Booking event'}
                  <select className="ep-input mt-2" value={chosen.id} onChange={e=>setEventId(e.target.value)}>
                    {events.map(ev=><option key={ev.id} value={ev.id}>{ev.title} · {ev.date}</option>)}
                  </select>
                  {unavailable && <span className="text-rose-700">{isBg?'Датата е заета.':'Date unavailable.'}</span>}
                </label> : <Link className="block ep-card p-4 text-cyan-700" to="/events/new">{isBg?'Създайте събитие, за да запазите дата':'Create an event to reserve a date'} →</Link>}
                {business.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-cyan-300 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div>
                        <h4 className="text-xl font-black text-slate-900">{pkg.name}</h4>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-cyan-600" />
                            {pkg.durationHours} {language === 'bg' ? 'часа ангажимент' : 'hours coverage'}
                          </span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-2xl font-black text-slate-900">€{pkg.price}</span>
                        <div className="text-[11px] text-emerald-600 font-bold">
                          {language === 'bg' ? '20% капаро с PayPal' : '20% deposit via PayPal'}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 mb-4">{pkg.description}</p>
                    {pkg.maxGuests && <p className="mb-3 text-xs font-bold">{isBg?'Капацитет':'Capacity'}: {pkg.maxGuests} {isBg?'гости':'guests'}</p>}

                    <div className="space-y-2 mb-6">
                      {pkg.features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookPackageWithPayPal(pkg)}
                      disabled={unavailable || (!chosen && !!import.meta.env.VITE_PAYMENTS_API_URL) || !!(chosen && pkg.maxGuests && pkg.maxGuests<chosen.guestCount)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Zap className="w-4 h-4" />
                      <span>{language === 'bg' ? 'Резервирай с капаро' : 'Book Package with Deposit'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: PORTFOLIO */}
            {activeTab === 'portfolio' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                {/* Category Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {portfolioCategories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPortfolioCategory(c)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        portfolioCategory === c
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      {c === 'All' ? (language === 'bg' ? 'Всички' : 'All') : c}
                    </button>
                  ))}
                </div>

                {/* Photos Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filteredPortfolio.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative h-48 rounded-2xl overflow-hidden cursor-pointer group bg-slate-100"
                      onClick={() => {
                        setLightboxImage(item.url);
                        setLightboxCaption(item.caption);
                      }}
                    >
                      <img
                        src={item.url}
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 text-white text-xs font-semibold">
                        {item.caption}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: REVIEWS */}
            {activeTab === 'reviews' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {language === 'bg' ? 'Проверени клиентски отзиви' : 'Verified Reviews'}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <RatingStars rating={business.rating} reviewCount={reviews.length} size="md" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">
                      {language === 'bg' ? 'Все още няма отзиви за този профил.' : 'No reviews yet for this business.'}
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <img src={rev.customerAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                            <div>
                              <span className="font-bold text-sm text-slate-900">{rev.customerName}</span>
                              <div className="text-xs text-slate-400">{rev.eventTitle} · {rev.date}</div>
                            </div>
                          </div>
                          <RatingStars rating={rev.rating.overall} size="sm" />
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: FAQ */}
            {activeTab === 'faq' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-3">
                <h3 className="text-xl font-bold text-slate-900 mb-4">
                  {language === 'bg' ? 'Често задавани въпроси' : 'Frequently Asked Questions'}
                </h3>
                {[
                  {
                    q: language === 'bg' ? 'Как се заплаща капарото?' : 'How is the deposit paid?',
                    a: language === 'bg' ? 'Капарото се заплаща сигурно с PayPal/карта през платформата при резервация.' : 'The deposit is paid securely online at checkout.',
                  },
                  {
                    q: language === 'bg' ? 'Пътувате ли извън вашия град?' : 'Do you travel outside your home city?',
                    a: language === 'bg' ? `Да, обслужваме събития в радиус до ${business.serviceRadiusKm} км.` : `Yes, we cover events up to ${business.serviceRadiusKm} km away.`,
                  },
                  {
                    q: language === 'bg' ? 'Има ли писмен договор?' : 'Is there a formal contract?',
                    a: language === 'bg' ? 'Да, за всяка резервация се генерира дигитално споразумение с детайли за ангажимента.' : 'Yes, every confirmed booking includes clear terms of service and deliverables.',
                  },
                ].map((f, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200/80 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                      className="w-full p-4 text-left font-bold text-sm text-slate-900 flex items-center justify-between bg-slate-50/60 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 transition-transform ${
                          openFaqIndex === i ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaqIndex === i && (
                      <div className="p-4 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                        {f.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar (4 cols) */}
          <div className="lg:col-span-4 sticky top-24 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xl shadow-slate-200/50">
              <div className="flex items-baseline justify-between mb-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'bg' ? 'Начална цена' : 'Starting From'}
                  </span>
                  <span className="text-3xl font-black text-slate-900">€{business.startingPrice}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {language === 'bg' ? 'PayPal' : 'PayPal'}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <button
                  type="button"
                  onClick={() => setIsQuoteOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-lg shadow-cyan-600/20 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{language === 'bg' ? 'Поискай индивидуална оферта' : 'Request Custom Quote'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('packages')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition border border-slate-200 cursor-pointer"
                >
                  <span>{language === 'bg' ? 'Виж пакети & капаро' : 'View Packages & Book'}</span>
                </button>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'bg' ? 'Капаро чрез PayPal' : 'PayPal deposit'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span>{language === 'bg' ? 'Отговор обикновено до 2 часа' : 'Fast response within 2 hours'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{language === 'bg' ? 'Проверен професионалист' : 'Verified Eventor partner'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
