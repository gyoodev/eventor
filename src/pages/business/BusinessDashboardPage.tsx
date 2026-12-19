import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  TrendingUp,
  Calendar,
  DollarSign,
  CheckCircle2,
  Tag,
  Send,
  MapPin,
  Users,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Plus,
  Layers,
  Image as ImageIcon,
  Wallet,
  Star,
  ArrowUpRight,
  Clock,
  Euro,
} from 'lucide-react';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { storage } from '../../services/storageService';
import { SendOfferModal } from '../../components/business/SendOfferModal';
import { CustomerRequest, Booking, Business, BusinessOffer } from '../../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';
import { useTranslation } from '../../i18n/LanguageContext';
import { AnimatedIcon, IconOrb } from '../../components/ui/AnimatedIcon';

export const BusinessDashboardPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const [requests, setRequests] = useState<CustomerRequest[]>(() => storage.getRequests());
  const [bookings, setBookings] = useState<Booking[]>(() => storage.getBookings());
  const [offers, setOffers] = useState<BusinessOffer[]>(() => storage.getOffers());
  const [selectedLead, setSelectedLead] = useState<CustomerRequest | null>(null);

  const currentBiz: Business = storage.getActiveBusiness();
  const currentUser = storage.getCurrentUser();

  const bizName = currentBiz?.name || currentUser?.name || (isBg ? 'Бизнес Партньор' : 'Business Partner');

  useEffect(() => {
    storage.fetchRequests().then((r) => setRequests(r));
    return storage.subscribe(() => {
      setRequests(storage.getRequests());
      setBookings(storage.getBookings());
      setOffers(storage.getOffers());
    });
  }, []);

  // Compute dynamic stats
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const activeBookingsCount = bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS').length;
  const pendingOffersCount = offers.filter((o) => o.status === 'Pending').length;

  const monthlyRevenueData = isBg
    ? [
        { month: 'Яну', revenue: 3200, bookings: 4 },
        { month: 'Фев', revenue: 4100, bookings: 5 },
        { month: 'Мар', revenue: 5400, bookings: 7 },
        { month: 'Апр', revenue: 6200, bookings: 8 },
        { month: 'Май', revenue: 7420, bookings: 9 },
        { month: 'Юни', revenue: totalRevenue > 0 ? totalRevenue : 8900, bookings: bookings.length || 10 },
      ]
    : [
        { month: 'Jan', revenue: 3200, bookings: 4 },
        { month: 'Feb', revenue: 4100, bookings: 5 },
        { month: 'Mar', revenue: 5400, bookings: 7 },
        { month: 'Apr', revenue: 6200, bookings: 8 },
        { month: 'May', revenue: 7420, bookings: 9 },
        { month: 'Jun', revenue: totalRevenue > 0 ? totalRevenue : 8900, bookings: bookings.length || 10 },
      ];

  const profileViewsData = isBg
    ? [
        { day: 'Пон', views: 120 },
        { day: 'Вто', views: 165 },
        { day: 'Сря', views: 190 },
        { day: 'Чет', views: 240 },
        { day: 'Пет', views: 310 },
        { day: 'Съб', views: 280 },
        { day: 'Нед', views: 230 },
      ]
    : [
        { day: 'Mon', views: 120 },
        { day: 'Tue', views: 165 },
        { day: 'Wed', views: 190 },
        { day: 'Thu', views: 240 },
        { day: 'Fri', views: 310 },
        { day: 'Sat', views: 280 },
        { day: 'Sun', views: 230 },
      ];

  // Upcoming confirmed bookings
  const upcomingBookings = bookings
    .filter((b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS')
    .slice(0, 3);

  return (
    <BusinessLayout>
      {/* Send Offer Modal */}
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="space-y-6">
        {/* Welcome Greeting Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-sky-950/20 ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-16 -top-20 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <IconOrb icon={Sparkles} tone="cyan" size="lg" animation="float" pulse className="hidden sm:inline-flex ring-1 ring-white/10" />
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                    <AnimatedIcon icon={Sparkles} size="xs" animation="glow" />
                    <span>{isBg ? 'Бизнес контролен панел' : 'Vendor Dashboard'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    <AnimatedIcon icon={ShieldCheck} size="xs" animation="pop" />
                    <span>{isBg ? 'Проверен партньор' : 'Verified Partner'}</span>
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {isBg ? `Добър ден, ${bizName}` : `Welcome, ${bizName}`} 👋
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-xl leading-relaxed">
                  {isBg
                    ? 'Имате нови клиентски запитвания, готови за изпращане на персонални оферти.'
                    : 'You have incoming qualified leads waiting for tailored proposals.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap">
              <Link
                to="/business/leads"
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/25"
              >
                <AnimatedIcon icon={Zap} size="sm" animation="glow" className="text-amber-300" />
                <span>{isBg ? `Запитвания (${requests.length})` : `Leads (${requests.length})`}</span>
              </Link>

              <Link
                to="/business/calendar"
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm text-slate-100 bg-white/10 hover:bg-white/20 active:scale-95 transition border border-white/10 backdrop-blur-sm"
              >
                <AnimatedIcon icon={Calendar} size="sm" animation="hover" />
                <span>{isBg ? 'Календар' : 'Calendar'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions Strip */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              {isBg ? 'Бързи действия (Quick Actions)' : 'Quick Actions'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <Link
              to="/business/leads"
              className="p-3 rounded-2xl bg-amber-50/70 hover:bg-amber-100/80 text-amber-900 border border-amber-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <Zap className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Нови запитвания' : 'Browse Leads'}</span>
            </Link>

            <Link
              to="/business/packages"
              className="p-3 rounded-2xl bg-cyan-50/70 hover:bg-cyan-100/80 text-cyan-900 border border-cyan-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <Layers className="w-5 h-5 text-cyan-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Добави пакет' : 'Add Package'}</span>
            </Link>

            <Link
              to="/business/portfolio"
              className="p-3 rounded-2xl bg-indigo-50/70 hover:bg-indigo-100/80 text-indigo-900 border border-indigo-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <ImageIcon className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Качи снимка' : 'Upload Media'}</span>
            </Link>

            <Link
              to="/business/reviews"
              className="p-3 rounded-2xl bg-purple-50/70 hover:bg-purple-100/80 text-purple-900 border border-purple-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <Star className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Клиентски отзиви' : 'View Reviews'}</span>
            </Link>

            <Link
              to="/business/finances"
              className="p-3 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-900 border border-emerald-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <Wallet className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Приходи & Фактури' : 'Finances & IBAN'}</span>
            </Link>

            <Link
              to="/business/promotions"
              className="p-3 rounded-2xl bg-rose-50/70 hover:bg-rose-100/80 text-rose-900 border border-rose-200/60 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <Sparkles className="w-5 h-5 text-rose-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{isBg ? 'Boost витрина' : 'Boost Listing'}</span>
            </Link>
          </div>
        </div>

        {/* 4 Dynamic Metric KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Входящи запитвания' : 'Qualified Leads'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
              {requests.length}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? 'Активни в България' : 'Active nationwide'}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Изпратени оферти' : 'Proposals Sent'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
              {offers.length}
            </div>
            <span className="text-xs font-bold text-cyan-700">
              {pendingOffersCount} {isBg ? 'чакат отговор' : 'pending response'}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Потвърдени резервации' : 'Bookings Won'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
              {bookings.length}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {activeBookingsCount} {isBg ? 'активни събития' : 'active events'}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Общ реализиран оборот' : 'Gross Turnover'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Euro className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-cyan-600 mb-1">
              €{totalRevenue.toLocaleString()}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? 'Ескроу гарантирани' : 'Escrow secured'}
            </span>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  {isBg ? 'Месечни приходи и резервации (€)' : 'Monthly Revenue Performance (€)'}
                </h3>
                <span className="text-xs text-slate-400">2026 Season</span>
              </div>
              <Link
                to="/business/analytics"
                className="text-xs font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
              >
                <span>{isBg ? 'Пълен анализ' : 'Full Analytics'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip formatter={(val: number) => [`€${val}`, isBg ? 'Приход' : 'Revenue']} />
                  <Bar dataKey="revenue" fill="#0D8DB8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  {isBg ? 'Преглеждания на профила (седмично)' : 'Profile Views (Weekly)'}
                </h3>
                <span className="text-xs text-slate-400">{isBg ? 'Органичен трафик' : 'Organic Traffic'}</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                +24%
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={profileViewsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="day" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip formatter={(val: number) => [val, isBg ? 'Преглеждания' : 'Views']} />
                  <Line type="monotone" dataKey="views" stroke="#0D8DB8" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Upcoming Bookings Schedule Widget */}
        {upcomingBookings.length > 0 && (
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-600" />
                <h3 className="font-extrabold text-base text-slate-900">
                  {isBg ? 'Предстоящи потвърдени събития' : 'Upcoming Confirmed Events'}
                </h3>
              </div>
              <Link
                to="/business/bookings"
                className="text-xs font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
              >
                <span>{isBg ? 'Виж всички резервации' : 'View All Bookings'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 truncate">{b.customerName}</span>
                    <span className="font-extrabold text-emerald-700">€{b.totalAmount}</span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900 truncate">{b.eventTitle}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{b.eventDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Matching Requests Section */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isBg ? 'Нови съвпадащи клиентски запитвания' : 'New Matching Customer Requests'}
              </h2>
              <p className="text-xs text-slate-500">
                {isBg
                  ? 'Отговорете с персонализирана оферта за секунди, за да увеличите шанса си за резервация.'
                  : 'Respond quickly with custom pricing to secure the booking.'}
              </p>
            </div>

            <Link
              to="/business/leads"
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 hover:underline"
            >
              <span>{isBg ? 'Виж всички' : 'View All'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-5 bg-slate-50 rounded-2xl border border-slate-200/70 hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-100 text-cyan-800">
                      94% {isBg ? 'Съвпадение' : 'Match'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      {req.eventType}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-900">{req.eventTitle}</h4>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-500 font-medium flex-wrap mb-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      {req.city}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                      {req.date}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-indigo-500" />
                      {req.guestCount} {isBg ? 'гости' : 'guests'}
                    </span>
                    <span>·</span>
                    <span className="font-bold text-emerald-600">
                      €{req.budgetMin} – €{req.budgetMax}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 max-w-2xl">
                    "{req.requirements}"
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedLead(req)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Изпрати оферта' : 'Send Offer'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BusinessLayout>
  );
};
