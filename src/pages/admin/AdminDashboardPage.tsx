import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { MetricCard } from '../../components/admin/MetricCard';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { storage } from '../../services/storageService';
import { FirestoreInitResult } from '../../services/firestoreInit';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminDashboardPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const gmvData = [
    { month: isBg ? 'Апр' : 'Apr', gmv: 68000, revenue: 13600 },
    { month: isBg ? 'Май' : 'May', gmv: 84000, revenue: 16800 },
    { month: isBg ? 'Юни' : 'Jun', gmv: 98000, revenue: 19600 },
    { month: isBg ? 'Юли' : 'Jul', gmv: 112000, revenue: 22400 },
    { month: isBg ? 'Авг' : 'Aug', gmv: 124820, revenue: 24820 },
  ];

  const categoryDistribution = [
    { name: isBg ? 'Фотография' : 'Photography', count: 88 },
    { name: isBg ? 'Локации' : 'Venues', count: 42 },
    { name: isBg ? 'DJ & Музика' : 'DJs & Music', count: 64 },
    { name: isBg ? 'Кетъринг' : 'Catering', count: 52 },
    { name: isBg ? 'Декорация' : 'Decoration', count: 47 },
    { name: isBg ? 'Торти' : 'Cakes', count: 31 },
  ];

  const { showToast } = useToast();
  const [isInitializing, setIsInitializing] = useState(false);
  const [initResult, setInitResult] = useState<FirestoreInitResult | null>(null);
  const [auditLogs, setAuditLogs] = useState(() => storage.getAuditLogs());
  const [syncStatus, setSyncStatus] = useState(() => storage.getFirestoreSyncStatus());

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setAuditLogs(storage.getAuditLogs());
      setSyncStatus(storage.getFirestoreSyncStatus());
    });
    return unsub;
  }, []);

  const handleInitFirestore = async (force: boolean = false) => {
    setIsInitializing(true);
    try {
      const res = await storage.seedFirestoreCollections(force);
      setInitResult(res);
      if (res.success) {
        showToast(res.message, 'success');
      } else {
        showToast(res.message || (isBg ? 'Информация за Firestore инициализация' : 'Firestore initialization notice'), 'warning');
      }
    } catch (err: any) {
      showToast(err?.message || (isBg ? 'Грешка при инициализация на Firestore' : 'Error executing Firestore initialization'), 'danger');
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Admin Sidebar */}
          <div className="lg:col-span-3">
            <AdminSidebar />
          </div>

          {/* Admin Main Workspace */}
          <div className="lg:col-span-9 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                  {isBg ? 'Административен контролен панел' : 'Platform Control Center'}
                </h1>
                <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
                  {isBg
                    ? 'Основни показатели, финансови тенденции, сигурност и логове на платформата.'
                    : 'High-level marketplace KPIs, revenue trends, and security audit logs.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{isBg ? 'Всички системи работят нормално' : 'All Systems Operational'}</span>
              </span>
            </div>

            {/* 6 Core Admin Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <MetricCard
                title={isBg ? 'Общо потребители' : 'Total Users'}
                value="12,482"
                change="+14.2%"
                isPositive={true}
                IconComponent={Users}
                color="#0D8DB8"
              />
              <MetricCard
                title={isBg ? 'Клиенти и организатори' : 'Customers'}
                value="10,842"
                change="+12.8%"
                isPositive={true}
                IconComponent={HeartHandshake}
                color="#134576"
              />
              <MetricCard
                title={isBg ? 'Проверени бизнеси' : 'Verified Businesses'}
                value="1,640"
                change="+8.4%"
                isPositive={true}
                IconComponent={ShieldCheck}
                color="#10B981"
              />
              <MetricCard
                title={isBg ? 'Активни събития' : 'Active Events'}
                value="3,284"
                change="+22.0%"
                isPositive={true}
                IconComponent={Calendar}
                color="#F59E0B"
              />
              <MetricCard
                title={isBg ? 'Месечни резервации' : 'Monthly Bookings'}
                value="1,248"
                change="+19.5%"
                isPositive={true}
                IconComponent={CalendarCheck}
                color="#0D8DB8"
              />
              <MetricCard
                title={isBg ? 'Приходи на платформата' : 'Platform Revenue'}
                value="€24,820"
                change="+28.3%"
                isPositive={true}
                IconComponent={Euro}
                color="#059669"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {isBg ? 'Оборот (GMV) & Приходи на платформата (€)' : 'Platform GMV & Revenue (€)'}
                    </h3>
                    <span className="text-xs text-slate-400">
                      {isBg ? 'Общ обем на транзакциите в България' : 'Gross merchandise volume across Bulgaria'}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-100">
                    {isBg ? 'Растеж 2026' : '2026 Growth'}
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={gmvData}>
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

              <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base mb-1">
                    {isBg ? 'Изпълнители по категории' : 'Providers by Category'}
                  </h3>
                  <span className="text-xs text-slate-400 block mb-4">
                    {isBg ? 'Активни регистрирани бизнеси' : 'Active registered vendors'}
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                      <XAxis type="number" stroke="#94A3B8" />
                      <YAxis dataKey="name" type="category" width={90} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0D8DB8" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Cloud Firestore Control */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                    <Database className="w-6 h-6" />
                  </div>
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
                        ? 'Управление и синхронизиране на 12-те основни колекции в базата данни с реални примерни данни.'
                        : 'Manage and seed the 12 core marketplace database collections with sample data & security rules.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer disabled:opacity-60"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(false)}
                  >
                    {isInitializing ? (
                      <span>{isBg ? 'Проверка...' : 'Checking...'}</span>
                    ) : (
                      <>
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Инициализирай Firestore' : 'Seed Firestore'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition shadow-sm cursor-pointer disabled:opacity-60"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(true)}
                  >
                    {isInitializing ? (
                      <span>{isBg ? 'Запис...' : 'Writing...'}</span>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Презапиши / Ре-инициализирай' : 'Force Overwrite / Re-seed'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Collections Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-4 border-t border-slate-100">
                {[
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
                  { name: 'auditLogs', label: isBg ? 'Одитен журнал' : 'Audit Logs', icon: FileText },
                  { name: 'subscriptionPlans', label: isBg ? 'Планове' : 'Subscription Plans', icon: CreditCard },
                ].map((col) => {
                  const Icon = col.icon;
                  return (
                    <div
                      key={col.name}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-slate-800 font-semibold truncate">{col.name}</span>
                      </div>
                      {initResult?.counts && initResult.counts[col.name] !== undefined ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                          {initResult.counts[col.name]} docs
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600 shrink-0">
                          {isBg ? 'Готов' : 'Ready'}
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

            {/* Audit Trail Table */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900">
                  {isBg ? 'Одитен журнал на събитията в реално време' : 'Live Platform Audit Trail'}
                </h3>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                  {auditLogs.length} {isBg ? 'записа' : 'events'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider">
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
