import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/ToastContext';

export const FavoritesPage: React.FC = () => {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(storage.getFavorites());
  const businesses = storage.getBusinesses();
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setFavoriteIds(storage.getFavorites());
    });
  }, []);

  const savedBusinesses = businesses.filter((b) => favoriteIds.includes(b.id));

  const handleShareList = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Saved favorites link copied to clipboard!', 'success');
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">Saved Favorites</h1>
            <p className="text-muted small mb-0">
              Shortlisted businesses and service providers for your upcoming events.
            </p>
          </div>

          {savedBusinesses.length > 0 && (
            <button
              className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2"
              onClick={handleShareList}
            >
              <i className="bi bi-share"></i>
              <span>Share Shortlist</span>
            </button>
          )}
        </div>

        {savedBusinesses.length === 0 ? (
          <EmptyState
            icon="bi-heart"
            title="No saved businesses yet"
            description="Explore our directory of verified photographers, DJs, venues, and caterers, and click the heart icon to save your favorites."
            actionText="Discover Professionals"
            actionLink="/businesses"
          />
        ) : (
          <div className="row g-4">
            {savedBusinesses.map((biz) => (
              <div className="col-xl-3 col-lg-4 col-md-6 col-12" key={biz.id}>
                <BusinessCard business={biz} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
