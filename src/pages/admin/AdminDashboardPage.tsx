import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  Building2,
  ShieldCheck,
  Calendar,
  CalendarCheck,
  Euro,
  Database,
  RefreshCw,
  CloudUpload,
  Layers,
  FileText,
  Tag,
  Star,
  MessageSquare,
  Megaphone,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Activity,
  HeartHandshake,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { MetricCard } from '../../components/admin/MetricCard';
import { AnimatedIcon, IconOrb } from '../../components/ui/AnimatedIcon';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { storage } from '../../services/storageService';
import { FirestoreInitResult, FirestoreDashboardData } from '../../services/firestoreInit';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { User, Business, CustomerEvent, Booking, Transaction, Category, AuditLogItem } from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  // Platform state
  const [users, setUsers] = useState<User[]>(() => storage.getUsers());
  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [events, setEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [bookings, setBookings] = useState<Booking[]>(() => storage.getBookings());
  const [transactions, setTransactions] = useState<Transaction[]>(() => storage.getTransactions());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => storage.getAuditLogs());
  const [collectionCounts, setCollectionCounts] = useState<Record<string, number>>({});

  // Status state
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [initResult, setInitResult] = useState<FirestoreInitResult | null>(null);
  const [syncStatus, setSyncStatus] = useState(() => storage.getFirestoreSyncStatus());

  // Function to pull real-time data directly from Firestore
  const loadFirestoreData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    try {
      const data: FirestoreDashboardData = await storage.fetchFirestoreDashboardData();
      if (data) {
        setUsers(data.users || []);
        setBusinesses(data.businesses || []);
        setEvents(data.events || []);
        setBookings(data.bookings || []);
        setTransactions(data.transactions || []);
        setCategories(data.categories || []);
        setAuditLogs(data.auditLogs || []);
        setCollectionCounts(data.counts || {});
        setLastSyncTime(new Date());
        if (isManualRefresh) {
          showToast(
            isBg
              ? 'Данните от Cloud Firestore бяха успешно актуализирани в реално време!'
              : 'Live Cloud Firestore data refreshed successfully!',
            'success'
          );
        }
      }
    } catch (err: any) {
      console.warn('Error loading Firestore dashboard data:', err);
      if (isManualRefresh) {
        showToast(
          err?.message || (isBg ? 'Грешка при синхронизация с Firestore.' : 'Error refreshing Firestore data.'),
          'danger'
        );
      }
    } finally {
      setIsLoading(false);
      if (isManualRefresh) setIsRefreshing(false);
    }
  }, [isBg, showToast]);

  // Initial load and subscription
  useEffect(() => {
    loadFirestoreData(false);

    const unsub = storage.subscribe(() => {
      setSyncStatus(storage.getFirestoreSyncStatus());
    });
    return unsub;
  }, [loadFirestoreData]);

  // Handle manual database re-seed / overwrite if clicked by admin
  const handleInitFirestore = async (force: boolean = false) => {
    setIsInitializing(true);
    try {
      const res = await storage.seedFirestoreCollections(force);
      setInitResult(res);
      if (res.success) {
        showToast(res.message, 'success');
        await loadFirestoreData(false);
      } else {
        showToast(res.message || (isBg ? 'Информация за Firestore инициализация' : 'Firestore initialization notice'), 'warning');
      }
    } catch (err: any) {
      showToast(err?.message || (isBg ? 'Грешка при инициализация на Firestore' : 'Error executing Firestore initialization'), 'danger');
    } finally {
      setIsInitializing(false);
    }
  };

  // --- Real-time Calculations from Firestore Collections ---
  const customerUsers = useMemo(() => users.filter((u) => u.role === 'CUSTOMER'), [users]);
  const businessUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          u.role === 'BUSINESS' ||
          u.role === 'BUSINESS_OWNER' ||
          u.role === 'BUSINESS_MANAGER' ||
          u.role === 'BUSINESS_STAFF'
      ),
    [users]
  );
  const adminUsers = useMemo(() => users.filter((u) => u.role === 'ADMIN'), [users]);
  const verifiedBusinesses = useMemo(() => businesses.filter((b) => b.verified), [businesses]);
  const confirmedBookings = useMemo(
    () => bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED'),
    [bookings]
  );

  // Platform GMV & Revenue from bookings and transactions
  const totalGmv = useMemo(() => {
    const bookingGmv = bookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
    return bookingGmv;
  }, [bookings]);

  const totalPlatformRevenue = useMemo(() => {
    return bookings.reduce((sum, b) => {
      const fee =
        Number(b.platformFee) > 0
          ? Number(b.platformFee)
          : (Number(b.totalAmount) || 0) * 0.05;
      return sum + fee;
    }, 0);
  }, [bookings]);

  // Dynamic GMV & Revenue by Month Chart Data (Trailing 5 months based on actual dates)
  const dynamicGmvData = useMemo(() => {
    const monthNamesBg = ['Яну', 'Фев', 'Мар', 'Апр', 'Май', 'Юни', 'Юли', 'Авг', 'Сеп', 'Окт', 'Ное', 'Дек'];
    const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const result = [];

    // Generate last 5 months
    for (let i = 4; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIndex = d.getMonth();
      const monthLabel = isBg ? monthNamesBg[monthIndex] : monthNamesEn[monthIndex];

      // Match bookings in this year & month
      let gmv = 0;
      let revenue = 0;

      bookings.forEach((b) => {
        const dateStr = b.paidAt || b.createdAt || b.eventDate;
        if (dateStr) {
          const bDate = new Date(dateStr);
          if (!isNaN(bDate.getTime()) && bDate.getFullYear() === year && bDate.getMonth() === monthIndex) {
            const amount = Number(b.totalAmount) || 0;
            gmv += amount;
            revenue += Number(b.platformFee) > 0 ? Number(b.platformFee) : amount * 0.05;
          }
        }
      });

      result.push({
        month: monthLabel,
        gmv: Math.round(gmv),
        revenue: Math.round(revenue),
      });
    }

    return result;
  }, [bookings, isBg]);

  // Dynamic Provider Distribution by Category Chart Data
  const dynamicCategoryDistribution = useMemo(() => {
    if (!categories || categories.length === 0) {
      return [];
    }

    const countsByCategory: Record<string, { name: string; count: number }> = {};

    categories.forEach((cat) => {
      const label = isBg ? (cat.nameBg || cat.name) : cat.name;
      countsByCategory[cat.id] = { name: label, count: 0 };
    });

    businesses.forEach((b) => {
      let matched = false;
      if (b.categoryId && countsByCategory[b.categoryId]) {
        countsByCategory[b.categoryId].count += 1;
        matched = true;
      } else if (b.categoryName) {
        const foundCat = categories.find(
          (c) =>
            c.name.toLowerCase() === b.categoryName?.toLowerCase() ||
            (c.nameBg && c.nameBg.toLowerCase() === b.categoryName?.toLowerCase())
        );
        if (foundCat && countsByCategory[foundCat.id]) {
          countsByCategory[foundCat.id].count += 1;
          matched = true;
        }
      }
      if (!matched && categories[0]) {
        countsByCategory[categories[0].id].count += 1;
      }
    });

    return Object.values(countsByCategory)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [categories, businesses, isBg]);

  // Collections list for database inspection
  const collectionsList = [
    { name: 'categories', label: isBg ? 'Категории' : 'Categories', icon: Layers },
    { name: 'businesses', label: isBg ? 'Бизнес профили' : 'Businesses', icon: Building2 },
    { name: 'users', label: isBg ? 'Потребители' : 'Users', icon: Users },
    { name: 'events', label: isBg ? 'Събития' : 'Events', icon: Calendar },
    { name: 'requests', label: isBg ? 'Запитвания' : 'Requests (RFQ)', icon: FileText },
    { name: 'offers', label: isBg ? 'Оферти' : 'Offers / Quotes', icon: Tag },
    { name: 'bookings', label: isBg ? 'Резервации' : 'Bookings', icon: CalendarCheck },
    { name: 'reviews', label: isBg ? 'Отзиви' : 'Reviews', icon: Star },
    { name: 'conversations', label: isBg ? 'Съобщения' : 'Messages', icon: MessageSquare },
    { name: 'verificationApplications', label: isBg ? 'Верификации' : 'Verifications', icon: ShieldCheck },
    { name: 'promotions', label: isBg ? 'Промоции' : 'Promotions', icon: Megaphone },
    { name: 'auditLogs', label: isBg ? 'Одитен журнал' : 'Audit Logs', icon: Activity },
    { name: 'subscriptionPlans', label: isBg ? 'Планове' : 'Subscription Plans', icon: CreditCard },
    { name: 'transactions', label: isBg ? 'Транзакции' : 'Transactions', icon: Euro },
  ];

  return (
    <div className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 ep-mesh opacity-80" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Admin Sidebar */}
          <div className="lg:col-span-3">
            <AdminSidebar />
          </div>

          {/* Admin Main Workspace */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Workspace Header */}
            <div className="ep-border-flow bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
                <div className="flex items-start gap-4 min-w-0">
                  <IconOrb icon={ShieldAlert} tone="dark" size="xl" animation="glow" pulse className="hidden sm:inline-flex" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="ep-chip text-rose-700">
                        <span className="ep-live-dot" />
                        {isBg ? 'Контролен център' : 'Control Center'}
                      </span>
                      {isLoading && (
                        <span className="ep-chip text-cyan-700">
                          <AnimatedIcon icon={RefreshCw} size="xs" animation="spin" />
                          {isBg ? 'Синхронизиране' : 'Syncing'}
                        </span>
                      )}
                      <span className="ep-chip text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {isBg ? 'Firestore на живо' : 'Firestore Live'}
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-3">
                      <span className="ep-text-gradient">
                        {isBg ? 'Административен контролен панел' : 'Platform Control Center'}
                      </span>
                    </h1>
                    <p className="text-slate-500 text-sm max-w-2xl leading-relaxed mt-1.5">
                      {isBg
                        ? 'Актуални данни в реално време, извлечени директно от Cloud Firestore колекциите.'
                        : 'Real-time marketplace KPIs, revenue trends, and security logs live from Cloud Firestore.'}
                    </p>
                    {lastSyncTime && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-2 font-mono">
                        <AnimatedIcon icon={Clock} size="xs" animation="none" />
                        <span>
                          {isBg ? 'Последно обновяване от Firestore:' : 'Last Firestore sync:'}{' '}
                          {lastSyncTime.toLocaleTimeString()} ({lastSyncTime.toLocaleDateString()})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => loadFirestoreData(true)}
                    disabled={isRefreshing || isLoading}
                    className="group inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition-all cursor-pointer disabled:opacity-60 shadow-lg shadow-cyan-600/20"
                    title={isBg ? 'Изтегли най-новите данни от Firestore' : 'Sync latest Firestore data'}
                  >
                    <AnimatedIcon
                      icon={RefreshCw}
                      size="sm"
                      animation={isRefreshing ? 'spin' : 'hover'}
                    />
                    <span>{isRefreshing ? (isBg ? 'Синхронизиране...' : 'Syncing...') : (isBg ? 'Обнови от Firestore' : 'Refresh Firestore')}</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <span className="ep-live-dot" />
                    <span>{isBg ? 'Свързан' : 'Connected'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* 6 Real-time Admin Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <MetricCard
                title={isBg ? 'Общо потребители' : 'Total Users'}
                value={users.length.toLocaleString()}
                change={`${customerUsers.length} ${isBg ? 'клиента' : 'clients'} · ${businessUsers.length} ${isBg ? 'бизнеса' : 'vendors'}`}
                isPositive={true}
                IconComponent={Users}
                color="#0D8DB8"
              />
              <MetricCard
                title={isBg ? 'Клиенти и организатори' : 'Customers'}
                value={customerUsers.length.toLocaleString()}
                change={`${((customerUsers.length / Math.max(users.length, 1)) * 100).toFixed(0)}% ${isBg ? 'от потребителите' : 'of userbase'}`}
                isPositive={true}
                IconComponent={HeartHandshake}
                color="#134576"
              />
              <MetricCard
                title={isBg ? 'Регистрирани бизнеси' : 'Registered Businesses'}
                value={businesses.length.toLocaleString()}
                change={`${verifiedBusinesses.length} ${isBg ? 'верифицирани' : 'verified'}`}
                isPositive={true}
                IconComponent={ShieldCheck}
                color="#10B981"
              />
              <MetricCard
                title={isBg ? 'Активни събития' : 'Active Events'}
                value={events.length.toLocaleString()}
                change={isBg ? 'Планирани в платформата' : 'Scheduled on platform'}
                isPositive={events.length > 0}
                IconComponent={Calendar}
                color="#F59E0B"
              />
              <MetricCard
                title={isBg ? 'Резервации' : 'Bookings'}
                value={bookings.length.toLocaleString()}
                change={`${confirmedBookings.length} ${isBg ? 'потвърдени' : 'confirmed'}`}
                isPositive={bookings.length > 0}
                IconComponent={CalendarCheck}
                color="#0D8DB8"
              />
              <MetricCard
                title={isBg ? 'Оборот (GMV) / Приходи' : 'Platform GMV & Fees'}
                value={`€${totalGmv.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`}
                change={`€${totalPlatformRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${isBg ? 'комисионни такси' : 'platform fee'}`}
                isPositive={totalGmv > 0}
                IconComponent={Euro}
                color="#059669"
              />
            </div>

            {/* Real-time Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="ep-card lg:col-span-8 p-6 sm:p-7">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-start gap-3">
                    <IconOrb icon={TrendingUp} tone="teal" size="sm" animation="float" />
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2 flex-wrap">
                        <span>{isBg ? 'Оборот (GMV) & Приходи по месеци (€)' : 'Platform GMV & Revenue by Month (€)'}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                          {isBg ? 'Реални резервации' : 'Live Data'}
                        </span>
                      </h3>
                      <span className="text-xs text-slate-400">
                        {isBg ? 'Оборот от потвърдени събития и транзакции в Cloud Firestore' : 'Gross merchandise volume from Firestore bookings'}
                      </span>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-100">
                    {isBg ? 'Оборот 2026' : '2026 Season'}
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dynamicGmvData}>
                      <defs>
                        <linearGradient id="gmvGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0D8DB8" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#0D8DB8" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" stroke="#94A3B8" />
                      <YAxis stroke="#94A3B8" />
                      <Tooltip formatter={(val: number) => [`€${val.toLocaleString()}`, isBg ? 'Сума' : 'Amount']} />
                      <Area type="monotone" dataKey="gmv" stroke="#0D8DB8" strokeWidth={2} fillOpacity={1} fill="url(#gmvGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="ep-card lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                  <IconOrb icon={Layers} tone="violet" size="sm" animation="pop" />
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base mb-1">
                      {isBg ? 'Изпълнители по категории' : 'Providers by Category'}
                    </h3>
                    <span className="text-xs text-slate-400 block">
                      {isBg ? 'Реално регистрирани бизнеси във Firestore' : 'Active registered businesses in Firestore'}
                    </span>
                  </div>
                </div>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dynamicCategoryDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                      <XAxis type="number" stroke="#94A3B8" allowDecimals={false} />
                      <YAxis dataKey="name" type="category" width={110} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0D8DB8" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Cloud Firestore Live Collections Control */}
            <div className="ep-card p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <IconOrb icon={Database} tone="amber" size="lg" animation="bounce" pulse />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {isBg ? 'Колекции в Cloud Firestore' : 'Cloud Firestore Collections'}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 font-mono">
                        eventor-gkdev
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                      {isBg
                        ? 'Преглед на реалния брой документи за всяка от 14-те колекции в базата данни на Eventor.'
                        : 'Accurate live document counts across all 14 database collections in Cloud Firestore.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer disabled:opacity-60"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(false)}
                  >
                    {isInitializing ? (
                      <span>{isBg ? 'Проверка...' : 'Checking...'}</span>
                    ) : (
                      <>
                        <AnimatedIcon icon={CloudUpload} size="sm" animation="hover" />
                        <span>{isBg ? 'Инициализирай базата' : 'Seed Missing'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition shadow-md shadow-cyan-600/20 cursor-pointer disabled:opacity-60"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(true)}
                  >
                    {isInitializing ? (
                      <span>{isBg ? 'Запис...' : 'Writing...'}</span>
                    ) : (
                      <>
                        <AnimatedIcon icon={RefreshCw} size="sm" animation="hover" />
                        <span>{isBg ? 'Презапиши / Ре-инициализирай' : 'Force Overwrite / Re-seed'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Collections Grid with Accurate Live Counts */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-4 border-t border-slate-100">
                {collectionsList.map((col) => {
                  const Icon = col.icon;
                  // Look up count from Firestore fetch, or fallback to storage arrays
                  const count =
                    collectionCounts[col.name] !== undefined
                      ? collectionCounts[col.name]
                      : col.name === 'users'
                      ? users.length
                      : col.name === 'businesses'
                      ? businesses.length
                      : col.name === 'categories'
                      ? categories.length
                      : col.name === 'bookings'
                      ? bookings.length
                      : col.name === 'events'
                      ? events.length
                      : col.name === 'transactions'
                      ? transactions.length
                      : col.name === 'auditLogs'
                      ? auditLogs.length
                      : 0;

                  return (
                    <div
                      key={col.name}
                      className="group p-3 bg-slate-50/80 hover:bg-white rounded-2xl border border-slate-200/60 hover:border-cyan-300/70 flex items-center justify-between text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-cyan-600/5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 group-hover:text-cyan-600 group-hover:border-cyan-200 transition-colors shrink-0">
                          <AnimatedIcon icon={Icon} size="xs" animation="hover" />
                        </span>
                        <div className="truncate">
                          <span className="font-mono text-slate-800 font-semibold block truncate">{col.name}</span>
                          <span className="text-[10px] text-slate-400 block">{col.label}</span>
                        </div>
                      </div>
                      {count > 0 ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0 font-mono">
                          {count} {count === 1 ? 'doc' : 'docs'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600 shrink-0 font-mono">
                          0 docs
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {initResult && (
                <div
                  className={`p-4 rounded-2xl text-xs flex flex-col gap-2 ${
                    initResult.success
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {initResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <strong>
                        {initResult.success
                          ? isBg ? 'Статус: Успех' : 'Status: Success'
                          : isBg ? 'Статус: Известие от Firestore' : 'Status: Firestore Notice'}
                      </strong>{' '}
                      — {initResult.message}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Audit Trail Table */}
            <div className="ep-card p-6 sm:p-8 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <IconOrb icon={FileText} tone="indigo" size="sm" animation="glow" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    {isBg ? 'Одитен журнал на събитията в реално време' : 'Live Platform Audit Trail'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Cloud Firestore
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 font-mono">
                  {auditLogs.length} {isBg ? 'записа' : 'events'}
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider">
                      <th className="py-3 px-3">{isBg ? 'Време' : 'Timestamp'}</th>
                      <th className="py-3 px-3">{isBg ? 'Потребител' : 'Actor'}</th>
                      <th className="py-3 px-3">{isBg ? 'Роля' : 'Role'}</th>
                      <th className="py-3 px-3">{isBg ? 'Действие' : 'Action'}</th>
                      <th className="py-3 px-3">{isBg ? 'Обект' : 'Target'}</th>
                      <th className="py-3 px-3">{isBg ? 'Статус' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400">
                          {isBg
                            ? 'Все още няма записани одиторски събития във Firestore.'
                            : 'No audit log activities recorded in Firestore yet.'}
                        </td>
                      </tr>
                    ) : (
                      auditLogs.slice(0, 10).map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/60 transition">
                          <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{log.timestamp}</td>
                          <td className="py-3 px-3 font-bold text-slate-900">{log.actor}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {log.role}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-cyan-600 font-semibold">{log.action}</td>
                          <td className="py-3 px-3 text-slate-500">{log.target}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
