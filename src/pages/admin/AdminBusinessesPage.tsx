import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminBusinessesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');

  useEffect(() => {
    storage.fetchBusinesses();
    const unsub = storage.subscribe(() => {
      setBusinesses(storage.getBusinesses());
    });
    return unsub;
  }, []);

  const filteredBusinesses = businesses.filter((b) => {
    if (
      search &&
      !b.name.toLowerCase().includes(search.toLowerCase()) &&
      !b.city.toLowerCase().includes(search.toLowerCase()) &&
      !b.categoryName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    if (categoryFilter && b.categoryId !== categoryFilter && b.categoryName !== categoryFilter) {
      return false;
    }
    if (verifiedFilter === 'verified' && !b.verified) return false;
    if (verifiedFilter === 'unverified' && b.verified) return false;
    return true;
  });

  const handleToggleVerified = (b: Business) => {
    const updated = { ...b, verified: !b.verified };
    storage.updateBusiness(updated);
    storage.logAdminAction(
      'BUSINESS_VERIFY',
      b.name,
      'SUCCESS',
      { status: updated.verified ? 'VERIFIED' : 'UNVERIFIED' }
    );
    showToast(
      isBg
        ? `Статусът на верификация за "${b.name}" е обновен на: ${updated.verified ? 'Верифициран' : 'Непотвърден'}`
        : `Verification status for "${b.name}" updated to: ${updated.verified ? 'Verified' : 'Unverified'}`,
      'info'
    );
  };

  const handleToggleFeatured = (b: Business) => {
    const updated = { ...b, featured: !b.featured };
    storage.updateBusiness(updated);
    storage.logAdminAction(
      'BUSINESS_FEATURE',
      b.name,
      'SUCCESS',
      { featured: updated.featured }
    );
    showToast(
      isBg
        ? `Промо статусът на "${b.name}" беше обновен!`
        : `Featured status for "${b.name}" updated!`,
      'info'
    );
  };

  const categories = storage.getCategories();

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Бизнес Профили & Изпълнители' : 'Business Directory & Vendors'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Управление на регистрираните агенции, локации, фотографи и изпълнители.'
                    : 'Manage verified vendor profiles, ratings, badges, and catalog listings.'}
                </p>
              </div>
              <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fw-semibold">
                {businesses.length} {isBg ? 'регистрирани фирми' : 'registered vendors'}
              </span>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <div className="row g-2">
                <div className="col-md-6 col-12">
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-pill border-start-0"
                      placeholder={isBg ? 'Търсене по фирма, категория или град...' : 'Search by name, category, or city...'}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-3 col-6">
                  <select
                    className="form-select rounded-pill"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="">{isBg ? 'Всички категории' : 'All Categories'}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 col-6">
                  <select
                    className="form-select rounded-pill"
                    value={verifiedFilter}
                    onChange={(e) => setVerifiedFilter(e.target.value)}
                  >
                    <option value="">{isBg ? 'Всички статуси' : 'All Badges'}</option>
                    <option value="verified">{isBg ? 'Само верифицирани' : 'Verified Only'}</option>
                    <option value="unverified">{isBg ? 'Непотвърдени' : 'Unverified Only'}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Businesses Table */}
            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>{isBg ? 'Изпълнител / Фирма' : 'Business'}</th>
                      <th>{isBg ? 'Категория' : 'Category'}</th>
                      <th>{isBg ? 'Град' : 'City'}</th>
                      <th>{isBg ? 'Рейтинг' : 'Rating'}</th>
                      <th>{isBg ? 'Статус' : 'Status'}</th>
                      <th>{isBg ? 'Действия' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBusinesses.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-5 text-muted">
                          <i className="bi bi-building fs-2 d-block mb-2 opacity-50"></i>
                          <span className="fw-semibold">
                            {isBg ? 'Няма намерени бизнес профили.' : 'No businesses found.'}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      filteredBusinesses.map((b) => (
                        <tr key={b.id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <img
                                src={b.logoImage || b.coverImage}
                                alt={b.name}
                                className="rounded-3 object-fit-cover shadow-xs"
                                style={{ width: 44, height: 44 }}
                              />
                              <div>
                                <span className="fw-bold text-dark d-block">{b.name}</span>
                                <span className="text-muted small text-truncate d-inline-block" style={{ maxWidth: '200px' }}>
                                  {b.tagline}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 small">
                              {b.categoryName}
                            </span>
                          </td>
                          <td className="text-secondary small">{b.city}</td>
                          <td>
                            <span className="text-warning fw-bold small">
                              ★ {b.rating ? b.rating.toFixed(1) : '5.0'}
                            </span>{' '}
                            <span className="text-muted small">({b.reviewCount || 0})</span>
                          </td>
                          <td>
                            <div className="d-flex flex-column gap-1">
                              {b.verified ? (
                                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-0.5 small d-inline-flex align-items-center gap-1">
                                  <i className="bi bi-patch-check-fill"></i> {isBg ? 'Верифициран' : 'Verified'}
                                </span>
                              ) : (
                                <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill px-2 py-0.5 small">
                                  {isBg ? 'Непотвърден' : 'Unverified'}
                                </span>
                              )}
                              {b.featured && (
                                <span className="badge bg-warning bg-opacity-10 text-warning-emphasis rounded-pill px-2 py-0.5 small d-inline-flex align-items-center gap-1">
                                  <i className="bi bi-star-fill"></i> {isBg ? 'Промо' : 'Featured'}
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-1">
                              <Link
                                to={`/business/${b.slug}`}
                                className="btn btn-outline-primary btn-sm rounded-pill px-2.5"
                                title={isBg ? 'Преглед' : 'View Profile'}
                                target="_blank"
                              >
                                <i className="bi bi-box-arrow-up-right"></i>
                              </Link>
                              <button
                                type="button"
                                className={`btn btn-sm rounded-pill px-2.5 ${
                                  b.verified ? 'btn-outline-warning' : 'btn-outline-success'
                                }`}
                                title={b.verified ? (isBg ? 'Отмени верификация' : 'Revoke Verification') : (isBg ? 'Одобри верификация' : 'Verify')}
                                onClick={() => handleToggleVerified(b)}
                              >
                                <i className={`bi ${b.verified ? 'bi-patch-minus' : 'bi-patch-check'}`}></i>
                              </button>
                              <button
                                type="button"
                                className={`btn btn-sm rounded-pill px-2.5 ${
                                  b.featured ? 'btn-warning text-white' : 'btn-outline-secondary'
                                }`}
                                title={b.featured ? (isBg ? 'Премахни от Промо' : 'Unfeature') : (isBg ? 'Маркирай като Промо' : 'Feature')}
                                onClick={() => handleToggleFeatured(b)}
                              >
                                <i className="bi bi-star"></i>
                              </button>
                            </div>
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
