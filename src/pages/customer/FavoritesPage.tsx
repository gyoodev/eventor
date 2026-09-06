import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const FavoritesPage: React.FC = () => {
  const { language } = useTranslation();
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
    showToast(
      language === 'bg'
        ? 'Връзката към списъка с любими е копирана!'
        : 'Saved favorites link copied to clipboard!',
      'success'
    );
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {language === 'bg' ? 'Запазени Любими' : 'Saved Favorites'}
            </h1>
            <p className="text-muted small mb-0">
              {language === 'bg'
                ? 'Запазени изпълнители и доставчици за предстоящите ви събития.'
                : 'Shortlisted businesses and service providers for your upcoming events.'}
            </p>
          </div>

          {savedBusinesses.length > 0 && (
            <button
              className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2"
              onClick={handleShareList}
            >
              <i className="bi bi-share"></i>
              <span>{language === 'bg' ? 'Сподели списъка' : 'Share Shortlist'}</span>
            </button>
          )}
        </div>

        {savedBusinesses.length === 0 ? (
          <EmptyState
            icon="bi-heart"
            title={language === 'bg' ? 'Все още нямате запазени изпълнители' : 'No saved businesses yet'}
            description={
              language === 'bg'
                ? 'Разгледайте нашия каталог от проверени фотографи, DJ, локации и кетъринг компании и натиснете иконката със сърце, за да ги запазите.'
                : 'Explore our directory of verified photographers, DJs, venues, and caterers, and click the heart icon to save your favorites.'
            }
            actionText={language === 'bg' ? 'Разгледай Професионалисти' : 'Discover Professionals'}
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
