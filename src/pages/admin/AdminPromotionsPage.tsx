import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { PromotionItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';

export const AdminPromotionsPage: React.FC = () => {
  const [promotions, setPromotions] = useState<PromotionItem[]>(storage.getPromotions());
  const businesses = storage.getBusinesses();
  const { showToast } = useToast();

  const [isAdding, setIsAdding] = useState(false);
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [placement, setPlacement] = useState<'HOMEPAGE' | 'CATEGORY_TOP' | 'SPONSORED'>('HOMEPAGE');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-10-01');

  useEffect(() => {
    return storage.subscribe(() => {
      setPromotions(storage.getPromotions());
    });
  }, []);

  const handleToggle = (id: string) => {
    storage.togglePromotion(id);
    showToast('Promotion status updated!', 'info');
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
    const newPromo: PromotionItem = {
      id: `promo-${Date.now()}`,
      businessId: targetBiz.id,
      businessName: targetBiz.name,
      placement,
      startDate,
      endDate,
      active: true,
    };

    const next = [...promotions, newPromo];
    setPromotions(next);
    localStorage.setItem('ep_promotions', JSON.stringify(next));
    showToast(`Promotion scheduled for ${targetBiz.name}!`, 'success');
    setIsAdding(false);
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
                <h2 className="fw-extrabold text-dark mb-1">Sponsored & Featured Promotions</h2>
                <p className="text-muted small mb-0">Schedule top spot placements and paid homepage spotlights.</p>
              </div>

              <button className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm" onClick={() => setIsAdding(true)}>
                <i className="bi bi-plus-lg me-1"></i> Schedule Promotion
              </button>
            </div>

            {isAdding && (
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
                <h5 className="fw-bold text-dark mb-3">Create Promotion Schedule</h5>
                <form onSubmit={handleCreatePromo}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Select Business</label>
                      <select
                        className="form-select rounded-3"
                        value={selectedBizId}
                        onChange={(e) => setSelectedBizId(e.target.value)}
                      >
                        {businesses.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.categoryName} - {b.city})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Ad Placement Tier</label>
                      <select
                        className="form-select rounded-3"
                        value={placement}
                        onChange={(e) => setPlacement(e.target.value as any)}
                      >
                        <option value="HOMEPAGE">Homepage Spotlight Hero</option>
                        <option value="CATEGORY_TOP">Category Top Fixed Banner</option>
                        <option value="SPONSORED">Sponsored Search Listing</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Start Date</label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">End Date</label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsAdding(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                      Activate Promotion
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>Business</th>
                      <th>Placement Slot</th>
                      <th>Schedule Period</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotions.map((p) => (
                      <tr key={p.id}>
                        <td className="fw-bold text-dark">{p.businessName}</td>
                        <td>
                          <span className="badge bg-primary rounded-pill px-2.5 py-1 small">
                            {p.placement}
                          </span>
                        </td>
                        <td className="text-muted small">
                          {p.startDate} → {p.endDate}
                        </td>
                        <td>
                          <span className={`badge rounded-pill px-2.5 py-1 ${
                            p.active ? 'bg-success' : 'bg-secondary'
                          }`}>
                            {p.active ? 'ACTIVE' : 'PAUSED'}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                              p.active ? 'btn-outline-danger' : 'btn-outline-success'
                            }`}
                            onClick={() => handleToggle(p.id)}
                          >
                            {p.active ? 'Pause Slot' : 'Resume'}
                          </button>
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
