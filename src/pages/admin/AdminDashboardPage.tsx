import React, { useState, useEffect } from 'react';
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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          {/* Admin Sidebar Navigation */}
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          {/* Admin Main Workspace */}
          <div className="col-lg-9 col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Административен контролен панел' : 'Platform Control Center'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Основни показатели, финансови тенденции, сигурност и логове на платформата.'
                    : 'High-level marketplace KPIs, revenue trends, and security audit logs.'}
                </p>
              </div>
              <span className="badge bg-success bg-opacity-10 text-success fw-bold px-3 py-2 rounded-pill">
                ● {isBg ? 'Всички системи работят нормално' : 'All Systems Operational'}
              </span>
            </div>

            {/* 6 Core Admin Metric Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Общо потребители' : 'Total Users'}
                  value="12,482"
                  change="+14.2%"
                  isPositive={true}
                  icon="bi-people-fill"
                  color="#0D8DB8"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Клиенти и организатори' : 'Customers'}
                  value="10,842"
                  change="+12.8%"
                  isPositive={true}
                  icon="bi-person-heart"
                  color="#134576"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Проверени бизнеси' : 'Verified Businesses'}
                  value="1,640"
                  change="+8.4%"
                  isPositive={true}
                  icon="bi-patch-check-fill"
                  color="#10B981"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Активни събития' : 'Active Events'}
                  value="3,284"
                  change="+22.0%"
                  isPositive={true}
                  icon="bi-calendar-event-fill"
                  color="#F59E0B"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Месечни резервации' : 'Monthly Bookings'}
                  value="1,248"
                  change="+19.5%"
                  isPositive={true}
                  icon="bi-cart-check-fill"
                  color="#0D8DB8"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title={isBg ? 'Приходи на платформата' : 'Platform Revenue'}
                  value="€24,820"
                  change="+28.3%"
                  isPositive={true}
                  icon="bi-currency-euro"
                  color="#059669"
                />
              </div>
            </div>

            {/* Charts */}
            <div className="row g-4 mb-4">
              <div className="col-lg-8 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h5 className="fw-bold text-dark mb-0">
                        {isBg ? 'Оборот (GMV) & Приходи на платформата (€)' : 'Platform GMV & Revenue (€)'}
                      </h5>
                      <span className="text-muted small">
                        {isBg ? 'Общ обем на транзакциите в България' : 'Gross merchandise volume across Bulgaria'}
                      </span>
                    </div>
                    <span className="badge bg-light text-primary fw-bold px-3 py-1 border">
                      {isBg ? 'Растеж 2026' : '2026 Growth'}
                    </span>
                  </div>
                  <div style={{ height: 260 }}>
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
                        <Area type="monotone" dataKey="gmv" stroke="#0D8DB8" fillOpacity={1} fill="url(#gmvGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                  <h5 className="fw-bold text-dark mb-1">
                    {isBg ? 'Изпълнители по категории' : 'Providers by Category'}
                  </h5>
                  <span className="text-muted small mb-3 d-block">
                    {isBg ? 'Активни регистрирани бизнеси' : 'Active registered vendors'}
                  </span>
                  <div style={{ height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                        <XAxis type="number" stroke="#94A3B8" />
                        <YAxis dataKey="name" type="category" width={90} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#134576" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Cloud Firestore Database Control & Seeding */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{ width: 48, height: 48, backgroundColor: '#FFF7ED', color: '#EA580C' }}
                  >
                    <i className="bi bi-database-fill-gear fs-4"></i>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="fw-bold text-dark mb-0">
                        {isBg ? 'Колекции в Cloud Firestore' : 'Cloud Firestore Collections'}
                      </h5>
                      <span className="badge bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25 rounded-pill small">
                        eventor-gkdev
                      </span>
                    </div>
                    <p className="text-muted small mb-0">
                      {isBg
                        ? 'Управление и синхронизиране на 12-те основни колекции в базата данни с реални примерни данни.'
                        : 'Manage and seed the 12 core marketplace database collections with sample data & security rules.'}
                    </p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-outline-secondary btn-sm rounded-3 fw-semibold"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(false)}
                  >
                    {isInitializing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                        {isBg ? 'Проверка...' : 'Checking...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-cloud-arrow-up me-1"></i>
                        {isBg ? 'Инициализирай Firestore' : 'Seed Firestore'}
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-primary btn-sm rounded-3 fw-semibold shadow-xs"
                    disabled={isInitializing}
                    onClick={() => handleInitFirestore(true)}
                  >
                    {isInitializing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                        {isBg ? 'Запис...' : 'Writing...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-arrow-repeat me-1"></i>
                        {isBg ? 'Презапиши / Ре-инициализирай' : 'Force Overwrite / Re-seed'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Collections Grid */}
              <div className="row g-2 pt-2 border-top">
                {[
                  { name: 'categories', label: isBg ? 'Категории' : 'Categories', icon: 'bi-grid' },
                  { name: 'businesses', label: isBg ? 'Бизнес профили' : 'Businesses', icon: 'bi-building' },
                  { name: 'users', label: isBg ? 'Потребители' : 'Users', icon: 'bi-people' },
                  { name: 'events', label: isBg ? 'Събития' : 'Events', icon: 'bi-calendar-event' },
                  { name: 'requests', label: isBg ? 'Запитвания' : 'Requests (RFQ)', icon: 'bi-file-earmark-text' },
                  { name: 'offers', label: isBg ? 'Оферти' : 'Offers / Quotes', icon: 'bi-tag' },
                  { name: 'bookings', label: isBg ? 'Резервации' : 'Bookings', icon: 'bi-bookmark-check' },
                  { name: 'reviews', label: isBg ? 'Отзиви' : 'Reviews', icon: 'bi-star' },
                  { name: 'conversations', label: isBg ? 'Съобщения' : 'Messages', icon: 'bi-chat-dots' },
                  { name: 'verificationApplications', label: isBg ? 'Верификации' : 'Verifications', icon: 'bi-patch-check' },
                  { name: 'promotions', label: isBg ? 'Промоции' : 'Promotions', icon: 'bi-megaphone' },
                  { name: 'auditLogs', label: isBg ? 'Одитен журнал' : 'Audit Logs', icon: 'bi-shield-check' },
                  { name: 'subscriptionPlans', label: isBg ? 'Планове' : 'Subscription Plans', icon: 'bi-credit-card-2-front' },
                ].map((col) => (
                  <div className="col-lg-3 col-md-4 col-6" key={col.name}>
                    <div className="p-2 px-3 bg-light rounded-3 d-flex align-items-center justify-content-between border">
                      <div className="d-flex align-items-center gap-2 small">
                        <i className={`bi ${col.icon} text-secondary`}></i>
                        <span className="font-monospace text-dark fw-medium" style={{ fontSize: '0.8rem' }}>
                          {col.name}
                        </span>
                      </div>
                      {initResult?.counts && initResult.counts[col.name] !== undefined ? (
                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill" style={{ fontSize: '0.7rem' }}>
                          {initResult.counts[col.name]} docs
                        </span>
                      ) : (
                        <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill" style={{ fontSize: '0.7rem' }}>
                          {isBg ? 'В готовност' : 'Ready'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {initResult && (
                <div className={`mt-3 p-3 rounded-3 small d-flex flex-column gap-2 ${initResult.success ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-dark border border-warning'}`}>
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi ${initResult.success ? 'bi-check-circle-fill' : 'bi-info-circle-fill'} fs-5 ${initResult.success ? 'text-success' : 'text-warning'}`}></i>
                    <div>
                      <strong>{initResult.success ? (isBg ? 'Статус: Успех' : 'Status: Success') : (isBg ? 'Статус: Известие от Firestore' : 'Status: Firestore Notice')}</strong> — {initResult.message}
                    </div>
                  </div>
                  {!initResult.success && (
                    <div className="mt-1 ps-4 text-muted small border-start border-warning ms-1">
                      💡 <strong>{isBg ? 'Бърза стъпка за активиране на запис:' : 'Quick Step to Enable Direct Seeding:'}</strong> {isBg ? 'Отворете Firebase Console → Firestore Database → таб Rules и приложете правилата от firestore.rules. След това натиснете "Презапиши / Ре-инициализирай" по-горе.' : 'Go to Firebase Console → Firestore Database → Rules tab, and deploy the rules from firestore.rules (or set allow read, write: if true;). Then click Force Overwrite / Re-seed above.'}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Recent Audit Log Activity */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
              <h5 className="fw-bold text-dark mb-3">
                {isBg ? 'Одитен журнал на събитията в реално време' : 'Live Platform Audit Trail'}
              </h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>{isBg ? 'Време' : 'Timestamp'}</th>
                      <th>{isBg ? 'Потребител' : 'Actor'}</th>
                      <th>{isBg ? 'Роля' : 'Role'}</th>
                      <th>{isBg ? 'Действие' : 'Action'}</th>
                      <th>{isBg ? 'Обект' : 'Target'}</th>
                      <th>{isBg ? 'Статус' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-muted small">
                          {isBg
                            ? 'Все още няма записани одиторски събития във Firestore.'
                            : 'No audit log activities recorded in Firestore yet.'}
                        </td>
                      </tr>
                    ) : (
                      auditLogs.slice(0, 10).map((log) => (
                      <tr key={log.id}>
                        <td className="text-muted small font-monospace">{log.timestamp}</td>
                        <td className="fw-semibold text-dark small">{log.actor}</td>
                        <td>
                          <span className="badge bg-light text-dark border small">{log.role}</span>
                        </td>
                        <td className="small font-monospace text-primary">{log.action}</td>
                        <td className="small text-secondary">{log.target}</td>
                        <td>
                          <span className="badge bg-success bg-opacity-10 text-success small">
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
