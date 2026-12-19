import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { Business } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { VerifiedBadge } from '../common/VerifiedBadge';
import { AnimatedIcon } from '../ui/AnimatedIcon';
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
  const [heartBeat, setHeartBeat] = useState(false);
  const { showToast } = useToast();

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const state = storage.toggleFavorite(business.id);
    setIsFavorite(state);
    setHeartBeat(true);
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
    <div className="group relative h-full flex flex-col bg-white rounded-[1.75rem] border border-slate-200/80 shadow-sm hover:shadow-2xl hover:shadow-cyan-900/10 hover:border-cyan-200/90 hover:-translate-y-1.5 transition-all duration-500 overflow-hidden">
      {/* Hover top hairline */}
      <div className="absolute top-0 left-0 right-0 h-[3px] z-20 bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Cover Image & Badges */}
      <div className="relative h-52 bg-slate-100">
        <Link to={`/business/${business.slug}`} aria-label={business.name} className="absolute inset-0 overflow-hidden bg-gradient-to-br from-cyan-800 to-indigo-950">
          <span className="absolute inset-0 grid place-items-center text-6xl text-white font-black">{business.name[0]}</span>
          {business.coverImage && <img
            src={business.coverImage}
            alt=""
            onError={e => { e.currentTarget.hidden = true; }}
            className="relative w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            loading="lazy"
            decoding="async"
          />}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/5 to-slate-950/25 group-hover:from-slate-950/45 transition-colors duration-500" />
        </Link>
        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-14 flex items-center gap-1.5 flex-wrap z-10">
          {business.verified && <VerifiedBadge />}
          {business.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-900 shadow-md shadow-amber-500/25">
              <AnimatedIcon icon={Star} size="xs" animation="pop" className="fill-slate-900" />
              <span>{language === 'bg' ? 'Препоръчан' : 'Featured'}</span>
            </span>
          )}
        </div>

        {/* Favorite Heart Button */}
        <button
          type="button"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer backdrop-blur-md z-10 ${
            isFavorite
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/40 scale-105'
              : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-500 hover:scale-110 shadow-sm'
          }`}
          onClick={handleToggleFav}
          onAnimationEnd={() => setHeartBeat(false)}
          aria-pressed={isFavorite}
          aria-label={language === 'bg' ? 'Любими' : 'Favorites'}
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
          <Heart
            className={`w-4 h-4 transition-transform ${isFavorite ? 'fill-white' : ''} ${
              heartBeat ? 'animate-[epIconPop_0.5s_ease]' : ''
            }`}
          />
        </button>

        {/* Avatar Overlap */}
        <div className="absolute -bottom-5 left-4 z-10">
          <div className="relative">
            <img
              src={business.logoImage || '/logo.svg'}
              onError={e => { if (!e.currentTarget.src.endsWith('/logo.svg')) e.currentTarget.src = '/logo.svg'; }}
              alt={business.name}
              className="w-12 h-12 rounded-2xl object-cover ring-4 ring-white shadow-lg bg-white group-hover:scale-105 transition-transform duration-300"
            />
            {business.verified && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 pt-7 flex flex-col flex-1">
        {/* Category & Rating Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold bg-gradient-to-r from-cyan-50 to-teal-50 text-cyan-800 border border-cyan-100">
            {getCategoryDisplayName(business.categoryName, language)}
          </span>
          <div className="flex items-center gap-1">
            <RatingStars rating={business.rating} reviewCount={business.reviewCount} size="sm" />
          </div>
        </div>

        {/* Title */}
        <h4 className="font-extrabold text-base text-slate-900 mb-1.5 group-hover:text-cyan-700 transition-colors line-clamp-1">
          <Link to={`/business/${business.slug}`} className="hover:underline decoration-cyan-400/60 underline-offset-4">
            {business.name}
          </Link>
        </h4>

        {/* Location & Coverage */}
        <p className="flex items-center gap-1 text-xs text-slate-500 mb-2.5">
          <AnimatedIcon icon={MapPin} size="xs" animation="hover" className="text-rose-500 shrink-0" />
          <span className="truncate">
            {business.city}, {language === 'bg' ? 'България' : 'Bulgaria'}
          </span>
          <span className="text-slate-300">·</span>
          <span className="whitespace-nowrap">
            {language === 'bg' ? `до ${business.serviceRadiusKm} км` : `up to ${business.serviceRadiusKm} km`}
          </span>
        </p>

        {/* Tagline */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
          {business.tagline}
        </p>

        {/* Footer: CTA */}
        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {language === 'bg' ? 'Цени от' : 'Starting from'}
            </span>
            <span className="text-base font-black text-slate-900 font-mono">€{business.startingPrice}</span>
          </div>

          <Link
            to={`/business/${business.slug}`}
            className="group/cta inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-cyan-700 bg-cyan-50 hover:bg-gradient-to-r hover:from-cyan-600 hover:to-teal-500 hover:text-white active:scale-[0.98] transition-all border border-cyan-200/70 hover:border-transparent shadow-2xs hover:shadow-md hover:shadow-cyan-600/20"
          >
            <Sparkles className="w-3 h-3 opacity-0 -ml-4 group-hover/cta:opacity-100 group-hover/cta:ml-0 transition-all duration-300" />
            <span>{language === 'bg' ? 'Виж профил' : 'View Profile'}</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover/cta:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
