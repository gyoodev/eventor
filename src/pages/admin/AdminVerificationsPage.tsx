import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { VerificationApplication } from '../../types';
import { useToast } from '../../components/common/ToastContext';

export const AdminVerificationsPage: React.FC = () => {
  const [verifications, setVerifications] = useState<VerificationApplication[]>(storage.getVerifications());
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setVerifications(storage.getVerifications());
    });
  }, []);

  const handleApprove = (v: VerificationApplication) => {
    storage.updateVerificationStatus(v.id, 'VERIFIED', 'Verified against Bulgarian Commercial Registry.');
    showToast(`Approved ${v.businessName}! Business now has ✓ VERIFIED badge.`, 'success');
  };

  const handleReject = (v: VerificationApplication) => {
    storage.updateVerificationStatus(v.id, 'REJECTED', 'Documents incomplete or mismatched registry data.');
    showToast(`Rejected verification for ${v.businessName}`, 'danger');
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
                <h2 className="fw-extrabold text-dark mb-1">Business Verification Queue</h2>
                <p className="text-muted small mb-0">
                  Review submitted trade register documentation and assign official verified trust badges.
                </p>
              </div>
            </div>

            <div className="row g-4">
              {verifications.map((v) => (
                <div className="col-12" key={v.id}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mb-3">
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <h4 className="fw-bold text-dark mb-0">{v.businessName}</h4>
                          <span className={`badge rounded-pill px-3 py-1 ${
                            v.status === 'VERIFIED' ? 'bg-success' : v.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-danger'
                          }`}>
                            {v.status}
                          </span>
                        </div>
                        <span className="text-muted small">Submitted on {v.createdAt}</span>
                      </div>

                      {v.status === 'PENDING' ? (
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-outline-danger rounded-pill px-3 py-1.5 fw-semibold small"
                            onClick={() => handleReject(v)}
                          >
                            Reject Application
                          </button>
                          <button
                            className="btn btn-success rounded-pill px-4 py-1.5 fw-bold text-white shadow-xs small"
                            onClick={() => handleApprove(v)}
                          >
                            <i className="bi bi-patch-check-fill me-1"></i> Approve & Grant Badge
                          </button>
                        </div>
                      ) : (
                        <span className="badge bg-light text-muted border px-3 py-1.5 rounded-pill small">
                          Processed
                        </span>
                      )}
                    </div>

                    <div className="row g-3 p-3 bg-light rounded-3 border small mb-3">
                      <div className="col-md-4 col-6">
                        <span className="text-muted d-block">Legal Entity Name:</span>
                        <span className="fw-bold text-dark">{v.companyName}</span>
                      </div>
                      <div className="col-md-4 col-6">
                        <span className="text-muted d-block">UIC / Trade Register #:</span>
                        <span className="fw-bold font-monospace text-dark">{v.registrationNumber}</span>
                      </div>
                      <div className="col-md-4 col-6">
                        <span className="text-muted d-block">Contact Phone:</span>
                        <span className="fw-semibold text-dark">{v.phone}</span>
                      </div>
                      <div className="col-md-6 col-12">
                        <span className="text-muted d-block">Contact Email:</span>
                        <span className="fw-semibold text-dark">{v.email}</span>
                      </div>
                      <div className="col-md-6 col-12">
                        <span className="text-muted d-block">Website:</span>
                        <a href={v.website} target="_blank" rel="noreferrer" className="text-primary fw-semibold">
                          {v.website}
                        </a>
                      </div>
                    </div>

                    <div>
                      <span className="fw-bold small text-muted text-uppercase d-block mb-2">
                        Uploaded Compliance Documents:
                      </span>
                      <div className="d-flex flex-wrap gap-2">
                        {v.documents.map((doc, idx) => (
                          <div key={idx} className="p-2 rounded-2 bg-white border d-flex align-items-center gap-2 small">
                            <i className="bi bi-file-earmark-pdf-fill text-danger fs-5"></i>
                            <span className="fw-semibold text-dark">{doc}</span>
                            <button
                              type="button"
                              className="btn btn-link btn-sm text-primary p-0 text-decoration-none ms-1"
                              onClick={() => showToast(`Opening ${doc}...`, 'info')}
                            >
                              Inspect
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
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
