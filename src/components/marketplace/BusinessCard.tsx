import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, MapPin, Sparkles, ArrowRight } from 'lucide-react';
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
    <div className="group h-full flex flex-col bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-cyan-900/5 hover:border-slate-300 transition-all duration-300 overflow-hidden">
      {/* Cover Image & Badges */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={business.coverImage}
          alt={business.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          {business.verified && <VerifiedBadge />}
          {business.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-900 shadow-sm">
              <Star className="w-3 h-3 fill-slate-900" />
              <span>{language === 'bg' ? 'Препоръчан' : 'Featured'}</span>
            </span>
          )}
        </div>

        {/* Favorite Heart Button */}
        <button
          type="button"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer backdrop-blur-md ${
            isFavorite
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30 scale-105'
              : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-500 hover:scale-110 shadow-sm'
          }`}
          onClick={handleToggleFav}
          title={
            isFavorite
              ? language === 'bg'
                ? 'Премахни от любими'
                : 'Remove from favorites'
              : language === 'bg'
              ? 'Запази в любими'
              : 'Save to favorites'
          }
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>

        {/* Avatar Overlap */}
        <div className="absolute -bottom-5 left-4 z-10">
          <img
            src={business.logoImage}
            alt={business.name}
            className="w-12 h-12 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white"
          />
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 pt-7 flex flex-col flex-1">
        {/* Category & Rating Row */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200/60">
            {getCategoryDisplayName(business.categoryName, language)}
          </span>
          <div className="flex items-center gap-1">
            <RatingStars rating={business.rating} reviewCount={business.reviewCount} size="sm" />
          </div>
        </div>

        {/* Title */}
        <h4 className="font-extrabold text-base text-slate-900 mb-1 group-hover:text-cyan-700 transition-colors line-clamp-1">
          <Link to={`/business/${business.slug}`} className="hover:underline">
            {business.name}
          </Link>
        </h4>

        {/* Location & Coverage */}
        <p className="flex items-center gap-1 text-xs text-slate-500 mb-2.5">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>
            {business.city}, {language === 'bg' ? 'България' : 'Bulgaria'}
          </span>
          <span className="text-slate-300">·</span>
          <span>
            {language === 'bg' ? `до ${business.serviceRadiusKm} км` : `up to ${business.serviceRadiusKm} km`}
          </span>
        </p>

        {/* Tagline */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
          {business.tagline}
        </p>

        {/* Footer: Price & CTA */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bg' ? 'Цени от' : 'Starting from'}
            </span>
            <span className="text-base font-extrabold text-slate-900">€{business.startingPrice}</span>
          </div>

          <Link
            to={`/business/${business.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-600 hover:text-white active:scale-[0.98] transition-all border border-cyan-200/60"
          >
            <span>{language === 'bg' ? 'Виж профил' : 'View Profile'}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
