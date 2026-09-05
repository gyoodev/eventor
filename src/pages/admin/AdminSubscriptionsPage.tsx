import React, { useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { SUBSCRIPTION_PLANS } from '../../services/mockData';
import { useToast } from '../../components/common/ToastContext';

export const AdminSubscriptionsPage: React.FC = () => {
  const [plans, setPlans] = useState(SUBSCRIPTION_PLANS);
  const { showToast } = useToast();

  const handleUpdatePrice = (tier: string, newPrice: number) => {
    setPlans((prev) => prev.map((p) => (p.tier === tier ? { ...p, priceMonthly: newPrice } : p)));
    showToast(`Updated pricing for ${tier} tier to €${newPrice}`, 'success');
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">Subscription Plans & SaaS Tiers</h2>
                <p className="text-muted small mb-0">Configure pricing, request quotas, and feature entitlements.</p>
              </div>
            </div>

            <div className="row g-4">
              {plans.map((p) => (
                <div className="col-md-4 col-12" key={p.tier}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                    <h5 className="fw-bold text-dark mb-1">{p.name}</h5>
                    <span className="badge bg-primary rounded-pill px-2.5 py-0.5 small align-self-start mb-3">
                      {p.tier} Tier
                    </span>

                    <div className="mb-3">
                      <label className="form-label small text-muted fw-bold">Monthly Price (€)</label>
                      <input
                        type="number"
                        className="form-control fw-extrabold text-primary fs-5"
                        value={p.priceMonthly}
                        onChange={(e) => handleUpdatePrice(p.tier, Number(e.target.value))}
                      />
                    </div>

                    <div className="small mb-3 text-muted">
                      <span>Max Inquiries: <strong>{p.maxRequests}</strong></span>
                    </div>

                    <ul className="list-unstyled small d-flex flex-column gap-1.5 flex-grow-1 text-secondary">
                      {p.features.map((f, i) => (
                        <li key={i} className="d-flex align-items-center gap-1.5">
                          <i className="bi bi-check-circle-fill text-success"></i>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      className="btn btn-outline-primary rounded-pill btn-sm w-100 mt-3"
                      onClick={() => showToast(`Saved tier ${p.name}`, 'info')}
                    >
                      Save Configuration
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
