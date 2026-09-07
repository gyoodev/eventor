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
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { SendOfferModal } from '../../components/business/SendOfferModal';
import { CustomerRequest, Booking, Business } from '../../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessDashboardPage: React.FC = () => {
  const { language } = useTranslation();
  const [requests, setRequests] = useState<CustomerRequest[]>(() => storage.getRequests());
  const [bookings, setBookings] = useState<Booking[]>(() => storage.getBookings());
  const [selectedLead, setSelectedLead] = useState<CustomerRequest | null>(null);
  const currentUser = storage.getCurrentUser();
  const businesses = storage.getBusinesses();
  const currentBiz: Business | undefined =
    businesses.find((b) => b.id === currentUser?.id || b.name === currentUser?.name) ||
    businesses.find((b) => b.id === 'biz-1') ||
    businesses[0];
  const bizName = currentBiz?.name || currentUser?.name || 'Бизнес Партньор';

  useEffect(() => {
    storage.fetchRequests().then((r) => setRequests(r));
    return storage.subscribe(() => {
      setRequests(storage.getRequests());
      setBookings(storage.getBookings());
    });
  }, []);

  const isBg = language === 'bg';

  const monthlyRevenueData = isBg ? [
    { month: 'Яну', revenue: 3200, bookings: 4 },
    { month: 'Фев', revenue: 4100, bookings: 5 },
    { month: 'Мар', revenue: 5400, bookings: 7 },
    { month: 'Апр', revenue: 6200, bookings: 8 },
    { month: 'Май', revenue: 7420, bookings: 9 },
  ] : [
    { month: 'Jan', revenue: 3200, bookings: 4 },
    { month: 'Feb', revenue: 4100, bookings: 5 },
    { month: 'Mar', revenue: 5400, bookings: 7 },
    { month: 'Apr', revenue: 6200, bookings: 8 },
    { month: 'May', revenue: 7420, bookings: 9 },
  ];

  const profileViewsData = isBg ? [
    { day: 'Пон', views: 120 },
    { day: 'Вто', views: 165 },
    { day: 'Сря', views: 190 },
    { day: 'Чет', views: 240 },
    { day: 'Пет', views: 310 },
    { day: 'Съб', views: 280 },
    { day: 'Нед', views: 230 },
  ] : [
    { day: 'Mon', views: 120 },
    { day: 'Tue', views: 165 },
    { day: 'Wed', views: 190 },
    { day: 'Thu', views: 240 },
    { day: 'Fri', views: 310 },
    { day: 'Sat', views: 280 },
    { day: 'Sun', views: 230 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      {/* Send Offer Modal */}
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                {isBg ? 'Бизнес портал' : 'Business Portal'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isBg ? 'Проверен партньор' : 'Verified Partner'}</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isBg ? `Добър ден, ${bizName}` : `Welcome, ${bizName}`} 👋
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {isBg
                ? 'Ето вашите месечни приходи, входящи клиентски запитвания и предстоящи резервации.'
                : 'Here is your revenue analytics, incoming qualified leads, and bookings.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/business/leads"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20"
            >
              <Zap className="w-4 h-4" />
              <span>{isBg ? `Подходящи запитвания (${requests.length})` : `Matched Leads (${requests.length})`}</span>
            </Link>

            <Link
              to="/business/calendar"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition border border-slate-200"
            >
              <Calendar className="w-4 h-4" />
              <span>{isBg ? 'Календар' : 'Calendar'}</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Нови запитвания' : 'New Leads'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">42</div>
            <span className="text-xs font-bold text-emerald-600">+18% този месец</span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Изпратени оферти' : 'Offers Sent'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">28</div>
            <span className="text-xs font-bold text-emerald-600">+12% този месец</span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Спечелени резервации' : 'Bookings Won'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">9</div>
            <span className="text-xs font-bold text-emerald-600">+25% конверсия</span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Общ приход' : 'Total Revenue'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-cyan-600 mb-1">€7,420</div>
            <span className="text-xs font-bold text-emerald-600">+30% ръст</span>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-extrabold text-base text-slate-900">
                {isBg ? 'Месечни приходи и резервации (€)' : 'Monthly Revenue Performance (€)'}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700">
                2026 Growth
              </span>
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

          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-extrabold text-base text-slate-900">
                {isBg ? 'Преглеждания на профила (седмично)' : 'Profile Views (Weekly)'}
              </h3>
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

        {/* Matching Requests Section */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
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
              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 hover:underline"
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
    </div>
  );
};
