import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { MetricCard } from '../../components/admin/MetricCard';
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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="container">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-primary text-white rounded-pill px-3 py-1">
                {isBg ? 'Бизнес портал' : 'Business Pro Portal'}
              </span>
              <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-0.5 small">
                ✓ {isBg ? 'Проверен партньор' : 'Verified Partner'}
              </span>
            </div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? `Добър ден, ${bizName}` : `Good day, ${bizName}`} 👋
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Ето вашите месечни приходи, входящи клиентски запитвания и предстоящи резервации.'
                : 'Here is your monthly revenue performance, incoming customer leads, and upcoming bookings.'}
            </p>
          </div>

          <div className="d-flex gap-2">
            <Link to="/business/leads" className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-flex align-items-center gap-2">
              <i className="bi bi-lightning-charge-fill"></i>
              <span>{isBg ? `Виж подходящи запитвания (${requests.length})` : `View Matched Leads (${requests.length})`}</span>
            </Link>
            <Link to="/business/calendar" className="btn btn-white bg-white border rounded-pill px-3 py-2.5 fw-semibold shadow-xs">
              <i className="bi bi-calendar3 me-1"></i> {isBg ? 'Календар' : 'Calendar'}
            </Link>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="row g-3 mb-4">
          <div className="col-lg-3 col-sm-6 col-12">
            <MetricCard
              title={isBg ? 'Нови запитвания този месец' : 'New Leads This Month'}
              value="42"
              change="+18%"
              isPositive={true}
              icon="bi-lightning-charge-fill"
              color="#F59E0B"
            />
          </div>
          <div className="col-lg-3 col-sm-6 col-12">
            <MetricCard
              title={isBg ? 'Изпратени оферти' : 'Offers Sent'}
              value="28"
              change="+12%"
              isPositive={true}
              icon="bi-tag-fill"
              color="#0D8DB8"
            />
          </div>
          <div className="col-lg-3 col-sm-6 col-12">
            <MetricCard
              title={isBg ? 'Спечелени резервации' : 'Bookings Won'}
              value="9"
              change="+25%"
              isPositive={true}
              icon="bi-check-circle-fill"
              color="#10B981"
            />
          </div>
          <div className="col-lg-3 col-sm-6 col-12">
            <MetricCard
              title={isBg ? 'Общ приход' : 'Total Revenue'}
              value="€7,420"
              change="+30%"
              isPositive={true}
              icon="bi-currency-euro"
              color="#0EA5E9"
            />
          </div>
        </div>

        {/* Recharts Analytics Charts */}
        <div className="row g-4 mb-4">
          <div className="col-lg-7 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">
                  {isBg ? 'Месечни приходи и резервации (€)' : 'Monthly Revenue & Bookings (€)'}
                </h5>
                <span className="badge bg-light text-muted border px-2.5 py-1">
                  {isBg ? 'Ръст 2026' : '2026 Growth'}
                </span>
              </div>
              <div style={{ height: 260 }}>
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
          </div>

          <div className="col-lg-5 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">
                  {isBg ? 'Преглеждания на профила (седмично)' : 'Profile Views (Weekly)'}
                </h5>
                <span className="badge bg-success bg-opacity-10 text-success fw-bold px-2.5 py-1">+24%</span>
              </div>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={profileViewsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="day" stroke="#94A3B8" />
                    <YAxis stroke="#94A3B8" />
                    <Tooltip formatter={(val: number) => [val, isBg ? 'Преглеждания' : 'Views']} />
                    <Line type="monotone" dataKey="views" stroke="#134576" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* High Match Customer Leads */}
        <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="fw-bold text-dark mb-1">
                {isBg ? 'Нови съвпадащи запитвания' : 'New Matching Requests'}
              </h5>
              <p className="text-muted small mb-0">
                {isBg
                  ? 'Отговорете бързо, за да увеличите драстично шанса си за спечелване на клиента.'
                  : 'Respond in under a minute to dramatically increase winning probability.'}
              </p>
            </div>
            <Link to="/business/leads" className="text-primary text-decoration-none fw-semibold small">
              {isBg ? 'Виж всички запитвания →' : 'View All Leads →'}
            </Link>
          </div>

          <div className="row g-3">
            {requests.map((req) => (
              <div className="col-12" key={req.id}>
                <div className="p-3.5 bg-light rounded-4 border d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className="match-score-badge">94% {isBg ? 'Съвпадение' : 'Match'}</span>
                      <span className="badge bg-primary rounded-pill px-2.5 py-1">{req.eventType}</span>
                      <h6 className="fw-bold text-dark mb-0">{req.eventTitle}</h6>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-3 text-muted small mb-2">
                      <span><i className="bi bi-geo-alt-fill text-danger me-1"></i>{req.city}</span>
                      <span>·</span>
                      <span><i className="bi bi-calendar-event text-primary me-1"></i>{req.date}</span>
                      <span>·</span>
                      <span><i className="bi bi-people-fill text-info me-1"></i>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                      <span>·</span>
                      <span className="fw-bold text-success"><i className="bi bi-currency-euro me-0.5"></i>€{req.budgetMin} – €{req.budgetMax}</span>
                    </div>
                    <p className="text-secondary small mb-0" style={{ maxWidth: 750 }}>
                      "{req.requirements}"
                    </p>
                  </div>

                  <div className="d-flex gap-2 w-100 w-lg-auto justify-content-end">
                    <button
                      className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm d-flex align-items-center gap-2 text-nowrap"
                      onClick={() => setSelectedLead(req)}
                    >
                      <i className="bi bi-send-fill"></i>
                      <span>{isBg ? 'Изпрати оферта' : 'Send Offer Now'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
