import React, { useState } from 'react';
import { storage } from '../../services/storageService';
import { Business, VerificationApplication } from '../../types';
import { useToast } from '../../components/common/ToastContext';

export const BusinessSettingsPage: React.FC = () => {
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0];
  const verifications = storage.getVerifications();
  const currentVerif = verifications.find((v) => v.businessId === currentBiz.id);

  const { showToast } = useToast();

  const [name, setName] = useState(currentBiz.name);
  const [tagline, setTagline] = useState(currentBiz.tagline);
  const [description, setDescription] = useState(currentBiz.description);
  const [city, setCity] = useState(currentBiz.city);
  const [radius, setRadius] = useState(currentBiz.serviceRadiusKm);
  const [startingPrice, setStartingPrice] = useState(currentBiz.startingPrice);

  // Verification Form
  const [companyName, setCompanyName] = useState('Momentum Arts Ltd');
  const [regNumber, setRegNumber] = useState('BG204891823');
  const [phone, setPhone] = useState('+359 89 987 6543');
  const [email, setEmail] = useState('contact@elegantmoments.bg');
  const [website, setWebsite] = useState('https://elegantmoments.bg');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    storage.updateBusiness({
      ...currentBiz,
      name,
      tagline,
      description,
      city,
      serviceRadiusKm: radius,
      startingPrice,
    });
    showToast('Business profile updated!', 'success');
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Verification documentation submitted for admin review!', 'success');
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-extrabold text-dark fs-2 mb-1">Business Profile & Verification</h1>
          <p className="text-muted small mb-0">Manage organization credentials, listing visibility, and trust status.</p>
        </div>

        <div className="row g-4">
          {/* Left: Profile Editor */}
          <div className="col-lg-7 col-12">
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <h5 className="fw-bold text-dark mb-3">Directory Listing Details</h5>

              <form onSubmit={handleSaveProfile}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">Business Brand Name</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">Tagline / Slogan</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted">Primary City</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold text-muted">Radius (km)</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold text-muted">From Price (€)</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(Number(e.target.value))}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-muted">Comprehensive Description</label>
                    <textarea
                      className="form-control rounded-3"
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="pt-3 border-top mt-4 text-end">
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Verification & Subscription */}
          <div className="col-lg-5 col-12 d-flex flex-column gap-4">
            {/* Verification Status Card */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0">Business Verification</h5>
                {currentBiz.verified ? (
                  <span className="badge bg-success rounded-pill px-3 py-1.5 fw-bold">
                    <i className="bi bi-patch-check-fill me-1"></i> VERIFIED
                  </span>
                ) : (
                  <span className="badge bg-warning text-dark rounded-pill px-3 py-1.5 fw-bold">
                    PENDING REVIEW
                  </span>
                )}
              </div>

              <p className="text-secondary small mb-3">
                Verified businesses receive 3x more customer inquiries and a permanent verified trust badge on all searches.
              </p>

              <form onSubmit={handleSubmitVerification}>
                <div className="mb-2">
                  <label className="form-label small fw-semibold text-muted">Legal Entity Name</label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label small fw-semibold text-muted">Trade Registry Number (EIK / UIC)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">Official Phone</label>
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">Website</label>
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-outline-success w-100 rounded-pill py-2 small fw-bold">
                  <i className="bi bi-upload me-1"></i> Update Verification Documents
                </button>
              </form>
            </div>

            {/* Current Plan Card */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">Membership Plan</span>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="fw-bold text-dark mb-0">{currentBiz.subscriptionTier} Plan</h5>
                <span className="fs-5 fw-extrabold text-primary">€69 / mo</span>
              </div>
              <p className="text-muted small mb-3">
                Includes top search ranking, homepage promotion, and unlimited request quotes.
              </p>
              <button
                className="btn btn-outline-primary w-100 rounded-pill py-2 small fw-bold"
                onClick={() => showToast('Subscription active! Renewal scheduled for 01 Oct 2026', 'info')}
              >
                Manage Subscription
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
