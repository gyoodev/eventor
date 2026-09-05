import React, { useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { MetricCard } from '../../components/admin/MetricCard';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { INITIAL_AUDIT_LOGS } from '../../services/mockData';
import { initializeFirestoreCollections, FirestoreInitResult } from '../../services/firestoreInit';
import { useToast } from '../../components/common/ToastContext';

export const AdminDashboardPage: React.FC = () => {
  const gmvData = [
    { month: 'Apr', gmv: 68000, revenue: 13600 },
    { month: 'May', gmv: 84000, revenue: 16800 },
    { month: 'Jun', gmv: 98000, revenue: 19600 },
    { month: 'Jul', gmv: 112000, revenue: 22400 },
    { month: 'Aug', gmv: 124820, revenue: 24820 },
  ];

  const categoryDistribution = [
    { name: 'Photography', count: 88 },
    { name: 'Venues', count: 42 },
    { name: 'DJs & Music', count: 64 },
    { name: 'Catering', count: 52 },
    { name: 'Decoration', count: 47 },
    { name: 'Cakes', count: 31 },
  ];

  const { showToast } = useToast();
  const [isInitializing, setIsInitializing] = useState(false);
  const [initResult, setInitResult] = useState<FirestoreInitResult | null>(null);

  const handleInitFirestore = async (force: boolean = false) => {
    setIsInitializing(true);
    try {
      const res = await initializeFirestoreCollections(force);
      setInitResult(res);
      if (res.success) {
        showToast(res.message, 'success');
      } else {
        showToast(res.message || 'Firestore initialization issue', 'danger');
      }
    } catch (err: any) {
      showToast(err?.message || 'Error executing Firestore initialization', 'danger');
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
                <h2 className="fw-extrabold text-dark mb-1">Platform Control Center</h2>
                <p className="text-muted small mb-0">High-level marketplace KPIs, revenue trends, and security audit logs.</p>
              </div>
              <span className="badge bg-success bg-opacity-10 text-success fw-bold px-3 py-2 rounded-pill">
                ● All Systems Operational
              </span>
            </div>

            {/* 6 Core Admin Metric Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Total Users"
                  value="12,482"
                  change="+14.2%"
                  isPositive={true}
                  icon="bi-people-fill"
                  color="#0D8DB8"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Customers"
                  value="10,842"
                  change="+12.8%"
                  isPositive={true}
                  icon="bi-person-heart"
                  color="#134576"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Verified Businesses"
                  value="1,640"
                  change="+8.4%"
                  isPositive={true}
                  icon="bi-patch-check-fill"
                  color="#10B981"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Active Events"
                  value="3,284"
                  change="+22.0%"
                  isPositive={true}
                  icon="bi-calendar-event-fill"
                  color="#F59E0B"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Monthly Bookings"
                  value="1,248"
                  change="+19.5%"
                  isPositive={true}
                  icon="bi-cart-check-fill"
                  color="#0D8DB8"
                />
              </div>
              <div className="col-md-4 col-sm-6 col-12">
                <MetricCard
                  title="Platform Revenue"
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
                      <h5 className="fw-bold text-dark mb-0">Platform GMV & Revenue (€)</h5>
                      <span className="text-muted small">Gross merchandise volume across Bulgaria</span>
                    </div>
                    <span className="badge bg-light text-primary fw-bold px-3 py-1 border">2026 Growth</span>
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
                        <Tooltip formatter={(val: number) => [`€${val.toLocaleString()}`, 'Amount']} />
                        <Area type="monotone" dataKey="gmv" stroke="#0D8DB8" fillOpacity={1} fill="url(#gmvGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                  <h5 className="fw-bold text-dark mb-1">Providers by Category</h5>
                  <span className="text-muted small mb-3 d-block">Active registered vendors</span>
                  <div style={{ height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                        <XAxis type="number" stroke="#94A3B8" />
                        <YAxis dataKey="name" type="category" width={80} stroke="#94A3B8" tick={{ fontSize: 11 }} />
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
                      <h5 className="fw-bold text-dark mb-0">Cloud Firestore Collections</h5>
                      <span className="badge bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25 rounded-pill small">
                        eventor-gkdev
                      </span>
                    </div>
                    <p className="text-muted small mb-0">
                      Manage and seed the 12 core marketplace database collections with sample data & security rules.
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
                        Checking...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-cloud-arrow-up me-1"></i>
                        Seed Firestore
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
                        Writing...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-arrow-repeat me-1"></i>
                        Force Overwrite / Re-seed
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Collections Grid */}
              <div className="row g-2 pt-2 border-top">
                {[
                  { name: 'categories', label: 'Categories', icon: 'bi-grid' },
                  { name: 'businesses', label: 'Businesses', icon: 'bi-building' },
                  { name: 'users', label: 'Users', icon: 'bi-people' },
                  { name: 'events', label: 'Events', icon: 'bi-calendar-event' },
                  { name: 'requests', label: 'Requests (RFQ)', icon: 'bi-file-earmark-text' },
                  { name: 'offers', label: 'Offers / Quotes', icon: 'bi-tag' },
                  { name: 'bookings', label: 'Bookings', icon: 'bi-bookmark-check' },
                  { name: 'reviews', label: 'Reviews', icon: 'bi-star' },
                  { name: 'conversations', label: 'Messages', icon: 'bi-chat-dots' },
                  { name: 'verificationApplications', label: 'Verifications', icon: 'bi-patch-check' },
                  { name: 'promotions', label: 'Promotions', icon: 'bi-megaphone' },
                  { name: 'auditLogs', label: 'Audit Logs', icon: 'bi-shield-check' },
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
                          Ready
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {initResult && (
                <div className={`mt-3 p-3 rounded-3 small d-flex align-items-center gap-2 ${initResult.success ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                  <i className={`bi ${initResult.success ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} fs-5`}></i>
                  <div>
                    <strong>{initResult.success ? 'Status: Success' : 'Status: Notice'}</strong> — {initResult.message}
                  </div>
                </div>
              )}
            </div>

            {/* Recent Audit Log Activity */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
              <h5 className="fw-bold text-dark mb-3">Live Platform Audit Trail</h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>Timestamp</th>
                      <th>Actor</th>
                      <th>Role</th>
                      <th>Action</th>
                      <th>Target</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INITIAL_AUDIT_LOGS.map((log) => (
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
                    ))}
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
