import React, { useState } from 'react';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import {
  TrendingUp,
  BarChart3,
  Users,
  Zap,
  CheckCircle2,
  Clock,
  Send,
  Calendar,
  Euro,
  Download,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const BusinessAnalyticsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [timeframe, setTimeframe] = useState<'30' | '90' | 'YTD'>('30');

  const requests = storage.getRequests();
  const offers = storage.getOffers();
  const bookings = storage.getBookings();

  const funnelLeads = Math.max(requests.length, 36);
  const funnelOffers = Math.max(offers.length, 24);
  const funnelBookings = Math.max(bookings.length, 9);
  const funnelCompleted = bookings.filter((b) => b.status === 'COMPLETED').length || 6;

  const leadToOfferRate = Math.round((funnelOffers / funnelLeads) * 100);
  const offerToBookingRate = Math.round((funnelBookings / funnelOffers) * 100);
  const overallWinRate = Math.round((funnelBookings / funnelLeads) * 100);

  const monthlyTrendData = isBg
    ? [
        { month: 'Яну', revenue: 3200, bookings: 3, leads: 18 },
        { month: 'Фев', revenue: 4100, bookings: 4, leads: 24 },
        { month: 'Мар', revenue: 5400, bookings: 5, leads: 31 },
        { month: 'Апр', revenue: 6200, bookings: 6, leads: 38 },
        { month: 'Май', revenue: 7800, bookings: 8, leads: 44 },
        { month: 'Юни', revenue: 9400, bookings: 10, leads: 52 },
      ]
    : [
        { month: 'Jan', revenue: 3200, bookings: 3, leads: 18 },
        { month: 'Feb', revenue: 4100, bookings: 4, leads: 24 },
        { month: 'Mar', revenue: 5400, bookings: 5, leads: 31 },
        { month: 'Apr', revenue: 6200, bookings: 6, leads: 38 },
        { month: 'May', revenue: 7800, bookings: 8, leads: 44 },
        { month: 'Jun', revenue: 9400, bookings: 10, leads: 52 },
      ];

  const categoryShareData = isBg
    ? [
        { category: 'Сватби', revenue: 14500, share: '62%' },
        { category: 'Корпоративни', revenue: 5200, share: '22%' },
        { category: 'Юбилеи & РД', revenue: 2600, share: '11%' },
        { category: 'Други събития', revenue: 1200, share: '5%' },
      ]
    : [
        { category: 'Weddings', revenue: 14500, share: '62%' },
        { category: 'Corporate', revenue: 5200, share: '22%' },
        { category: 'Birthdays', revenue: 2600, share: '11%' },
        { category: 'Other Events', revenue: 1200, share: '5%' },
      ];

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Category,Revenue,Bookings', 'Weddings,14500,8', 'Corporate,5200,3', 'Birthdays,2600,2'].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eventor_business_analytics_${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(isBg ? 'Аналитичният отчет беше свален успешно!' : 'Analytics report downloaded!', 'success');
  };

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Анализи & Конверсия на сделките' : 'Business Analytics & Funnel'}
      activeSubtitle={
        isBg
          ? 'Следете фунията на продажбите, средния чек и разпределението на приходите по типове събития.'
          : 'Monitor your sales pipeline, win rate conversion, and category revenue share.'
      }
      actions={
        <div className="flex items-center gap-2">
          {/* Timeframe Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setTimeframe('30')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                timeframe === '30' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 {isBg ? 'дни' : 'days'}
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('90')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                timeframe === '90' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              90 {isBg ? 'дни' : 'days'}
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('YTD')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                timeframe === 'YTD' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              YTD 2026
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{isBg ? 'Експорт' : 'Export'}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 4 Performance Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Спечелени сделки (Win Rate)' : 'Booking Win Rate'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-cyan-700 mb-1">{overallWinRate}%</div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? '+8% спрямо средното' : '+8% above benchmark'}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Среден чек на резервация' : 'Average Deal Size'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Euro className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">€1,850</div>
            <span className="text-xs font-bold text-emerald-600">+14% YoY ръст</span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Скорост на отговор' : 'Avg Response Speed'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
              22 {isBg ? 'мин' : 'min'}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? 'Топ 5% бързи отговори' : 'Top 5% fastest vendors'}
            </span>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Клиентска конверсия' : 'Lead Conversion'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-700 mb-1">{offerToBookingRate}%</div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? 'От оферта към капаро' : 'Offer to booked deposit'}
            </span>
          </div>
        </div>

        {/* Sales Conversion Funnel */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {isBg ? 'Фуния на клиентските запитвания (Sales Funnel)' : 'Lead Conversion Funnel'}
            </h3>
            <p className="text-xs text-slate-500">
              {isBg
                ? 'Проследете как входящите запитвания се превръщат в завършени и платени събития.'
                : 'See the drop-off and conversion progression from initial lead to confirmed booking.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
            {/* Stage 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
                <span>1. {isBg ? 'Подходящи Leads' : 'Matched Leads'}</span>
                <Zap className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="text-3xl font-black text-slate-900">{funnelLeads}</div>
              <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-amber-500 w-full rounded-full" />
              </div>
              <div className="text-[11px] text-slate-400">100% {isBg ? 'входящи' : 'inbound'}</div>
            </div>

            {/* Stage 2 */}
            <div className="p-4 rounded-2xl bg-cyan-50/50 border border-cyan-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-cyan-800">
                <span>2. {isBg ? 'Изпратени оферти' : 'Offers Sent'}</span>
                <Send className="w-3.5 h-3.5 text-cyan-600" />
              </div>
              <div className="text-3xl font-black text-cyan-900">{funnelOffers}</div>
              <div className="w-full h-1.5 rounded-full bg-cyan-100 overflow-hidden">
                <div
                  className="h-full bg-cyan-600 rounded-full"
                  style={{ width: `${leadToOfferRate}%` }}
                />
              </div>
              <div className="text-[11px] text-cyan-700 font-bold">{leadToOfferRate}% {isBg ? 'активност' : 'response rate'}</div>
            </div>

            {/* Stage 3 */}
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-indigo-800">
                <span>3. {isBg ? 'Спечелени резервации' : 'Bookings Won'}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
              </div>
              <div className="text-3xl font-black text-indigo-900">{funnelBookings}</div>
              <div className="w-full h-1.5 rounded-full bg-indigo-100 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${overallWinRate * 2}%` }}
                />
              </div>
              <div className="text-[11px] text-indigo-700 font-bold">{offerToBookingRate}% {isBg ? 'приети оферти' : 'accepted offers'}</div>
            </div>

            {/* Stage 4 */}
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-800">
                <span>4. {isBg ? 'Завършени събития' : 'Completed Events'}</span>
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-emerald-900">{funnelCompleted}</div>
              <div className="w-full h-1.5 rounded-full bg-emerald-100 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full w-4/5" />
              </div>
              <div className="text-[11px] text-emerald-700 font-bold">
                €{(funnelCompleted * 1850).toLocaleString()} {isBg ? 'реализирани' : 'realized'}
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Growth Area Chart */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  {isBg ? 'Месечна динамика на приходите (€)' : 'Monthly Revenue Performance (€)'}
                </h4>
                <span className="text-xs text-slate-400">2026 Season Performance</span>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                +28% Growth
              </span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D8DB8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0D8DB8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip formatter={(val: number) => [`€${val}`, isBg ? 'Приход' : 'Revenue']} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0D8DB8"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue by Category Bar Chart */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  {isBg ? 'Приходи по категория' : 'Revenue by Category'}
                </h4>
                <span className="text-xs text-slate-400">{isBg ? 'Дял по типове поръчки' : 'Share of bookings'}</span>
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryShareData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" stroke="#94A3B8" />
                  <YAxis dataKey="category" type="category" stroke="#64748B" width={90} />
                  <Tooltip formatter={(val: number) => [`€${val}`, isBg ? 'Приход' : 'Revenue']} />
                  <Bar dataKey="revenue" fill="#14B8A6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </BusinessLayout>
  );
};
