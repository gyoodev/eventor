import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Share2, Sparkles, ArrowRight } from 'lucide-react';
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
    <div className="min-h-[85vh] bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold mb-3">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>
                {savedBusinesses.length}{' '}
                {language === 'bg'
                  ? savedBusinesses.length === 1
                    ? 'запазен профил'
                    : 'запазени профила'
                  : savedBusinesses.length === 1
                  ? 'saved vendor'
                  : 'saved vendors'}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
              {language === 'bg' ? 'Запазени Любими' : 'Saved Favorites'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl">
              {language === 'bg'
                ? 'Запазени изпълнители и доставчици за предстоящите ви събития. Сравнявайте и резервирайте с лекота.'
                : 'Shortlisted businesses and service providers for your upcoming events. Compare and book with ease.'}
            </p>
          </div>

          {savedBusinesses.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition shadow-sm border border-slate-200/60"
                onClick={handleShareList}
              >
                <Share2 className="w-4 h-4 text-slate-600" />
                <span>{language === 'bg' ? 'Сподели списъка' : 'Share Shortlist'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Section */}
        {savedBusinesses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200/80 shadow-sm text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto mb-4 text-rose-500 shadow-inner">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {language === 'bg' ? 'Все още нямате запазени изпълнители' : 'No saved businesses yet'}
            </h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
              {language === 'bg'
                ? 'Разгледайте нашия каталог от проверени фотографи, DJ, локации и кетъринг компании и натиснете иконката със сърце, за да ги запазите тук.'
                : 'Explore our directory of verified photographers, DJs, venues, and caterers, and click the heart icon to save your favorites here.'}
            </p>
            <Link
              to="/businesses"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-md shadow-cyan-600/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === 'bg' ? 'Разгледай Професионалисти' : 'Discover Professionals'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedBusinesses.map((biz) => (
              <div key={biz.id} className="h-full">
                <BusinessCard business={biz} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
