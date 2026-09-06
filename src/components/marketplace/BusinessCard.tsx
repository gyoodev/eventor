import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Business } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { VerifiedBadge } from '../common/VerifiedBadge';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

interface BusinessCardProps {
  business: Business;
}

const getCategoryDisplayName = (name: string, lang: string) => {
  if (lang !== 'bg') return name;
  const map: Record<string, string> = {
    Venues: 'Локации и зали',
    Photography: 'Фотография',
    Videography: 'Видеозаснемане',
    'DJs & Music': 'DJ и Музика',
    Catering: 'Кетъринг',
    'Decor & Flowers': 'Декорация и Цветя',
    'Event Planning': 'Организация и Агенции',
    'Hair & Makeup': 'Прическа и Грим',
    'Cakes & Desserts': 'Торти и Сладкарство',
    'Hosts & Animators': 'Водещи и Аниматори',
    'Lighting & Effects': 'Осветление и Ефекти',
    'Transport & Cars': 'Транспорт и Автомобили',
    Decoration: 'Декорация и Цветя',
  };
  return map[name] || name;
};

export const BusinessCard: React.FC<BusinessCardProps> = ({ business }) => {
  const { language } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(() => storage.getFavorites().includes(business.id));
  const { showToast } = useToast();

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const state = storage.toggleFavorite(business.id);
    setIsFavorite(state);
    showToast(
      state
        ? language === 'bg'
          ? `Добавен ${business.name} в любими`
          : `Added ${business.name} to your favorites`
        : language === 'bg'
        ? `Премахнат от любими`
        : `Removed from favorites`,
      state ? 'success' : 'info'
    );
  };

  return (
    <div className="card card-hover h-100 border-0 rounded-4 overflow-hidden bg-white shadow-sm d-flex flex-column">
      {/* Cover Image & Quick Badges */}
      <div className="position-relative" style={{ height: '220px' }}>
        <img
          src={business.coverImage}
          alt={business.name}
          className="w-100 h-100 object-fit-cover"
          loading="lazy"
        />
        {/* Top Badges */}
        <div className="position-absolute top-0 start-0 m-3 d-flex gap-2">
          {business.verified && <VerifiedBadge />}
          {business.featured && (
            <span className="badge bg-warning text-dark fw-bold rounded-pill px-2.5 py-1" style={{ fontSize: '0.75rem' }}>
              <i className="bi bi-star-fill me-1"></i> {language === 'bg' ? 'Препоръчан' : 'Featured'}
            </span>
          )}
        </div>

        {/* Favorite Heart */}
        <button
          className={`btn-heart position-absolute top-0 end-0 m-3 ${isFavorite ? 'active' : ''}`}
          onClick={handleToggleFav}
          title={
            isFavorite
              ? language === 'bg' ? 'Премахни от любими' : 'Remove from favorites'
              : language === 'bg' ? 'Запази в любими' : 'Save to favorites'
          }
        >
          <i className={`bi ${isFavorite ? 'bi-heart-fill text-danger' : 'bi-heart'}`}></i>
        </button>

        {/* Logo Avatar Overlap */}
        <div className="position-absolute bottom-0 start-0 ms-3 translate-middle-y">
          <img
            src={business.logoImage}
            alt={business.name}
            className="rounded-circle border border-3 border-white shadow-sm object-fit-cover"
            style={{ width: 54, height: 54 }}
          />
        </div>
      </div>

      {/* Card Content */}
      <div className="card-body p-3 pt-4 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="badge-category small">
            {getCategoryDisplayName(business.categoryName, language)}
          </span>
          <RatingStars rating={business.rating} reviewCount={business.reviewCount} size="sm" />
        </div>

        <h5 className="fw-bold text-dark mb-1 text-truncate" title={business.name}>
          <Link to={`/business/${business.slug}`} className="text-dark text-decoration-none hover-primary">
            {business.name}
          </Link>
        </h5>

        <p className="text-muted small mb-2 d-flex align-items-center gap-1">
          <i className="bi bi-geo-alt-fill text-danger"></i>
          <span>{business.city}, {language === 'bg' ? 'България' : 'Bulgaria'}</span>
          <span className="text-black-50">· {language === 'bg' ? `до ${business.serviceRadiusKm} км` : `up to ${business.serviceRadiusKm} km`}</span>
        </p>

        <p className="text-secondary small mb-3 flex-grow-1 line-clamp-2" style={{ fontSize: '0.85rem' }}>
          {business.tagline}
        </p>

        {/* Starting Price & Action */}
        <div className="pt-2 border-top d-flex align-items-center justify-content-between mt-auto">
          <div>
            <span className="text-muted small d-block" style={{ fontSize: '0.75rem' }}>
              {language === 'bg' ? 'Цени от' : 'Starting from'}
            </span>
            <span className="fw-bold fs-6 text-dark">€{business.startingPrice}</span>
          </div>
          <Link
            to={`/business/${business.slug}`}
            className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1.5 fw-semibold"
          >
            {language === 'bg' ? 'Виж профил' : 'View Profile'}
          </Link>
        </div>
      </div>
    </div>
  );
};
