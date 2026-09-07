import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Send,
  ArrowUpDown,
  Sparkles,
  X,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { FilterPanel, FilterState } from '../../components/marketplace/FilterPanel';
import { EmptyState } from '../../components/common/EmptyState';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { useTranslation } from '../../i18n/LanguageContext';
import { getCityDisplayName } from '../../data/bulgariaLocations';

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

export const BrowseBusinessesPage: React.FC = () => {
  const { language } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'priceAsc' | 'priceDesc'>('recommended');

  const [businesses, setBusinesses] = useState(storage.getBusinesses());

  useEffect(() => {
    storage.fetchBusinesses();
    return storage.subscribe(() => {
      setBusinesses(storage.getBusinesses());
    });
  }, []);

  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.get('category') || '',
    city: searchParams.get('city') || '',
    maxPrice: searchParams.get('budget') === '0-500' ? 500 : 4000,
    minRating: 0,
    verifiedOnly: false,
    instantBookingOnly: false,
    eventType: '',
  });

  const [searchQuery, setSearchQuery] = useState('');

  // Sync with searchParams
  useEffect(() => {
    const cat = searchParams.get('category');
    const city = searchParams.get('city');
    setFilters((prev) => ({
      ...prev,
      category: cat !== null ? cat : '',
      city: city !== null ? city : '',
    }));
  }, [searchParams]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((b) => {
      // Full-text query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = b.name.toLowerCase().includes(q);
        const matchDesc = b.description.toLowerCase().includes(q);
        const matchCat = b.categoryName.toLowerCase().includes(q);
        const matchCity = b.city.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchCat && !matchCity) return false;
      }

      // Category
      if (filters.category && b.categoryName !== filters.category) {
        return false;
      }

      // City / Location
      if (filters.city && b.city.toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }

      // Max price
      if (b.startingPrice > filters.maxPrice) {
        return false;
      }

      // Rating
      if (filters.minRating > 0 && b.rating < filters.minRating) {
        return false;
      }

      // Verified
      if (filters.verifiedOnly && !b.verified) {
        return false;
      }

      // Instant booking
      if (filters.instantBookingOnly && !b.instantBooking) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'priceAsc') return a.startingPrice - b.startingPrice;
      if (sortBy === 'priceDesc') return b.startingPrice - a.startingPrice;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [businesses, searchQuery, filters, sortBy]);

  const handleResetFilters = () => {
    setFilters({
      category: '',
      city: '',
      maxPrice: 4000,
      minRating: 0,
      verifiedOnly: false,
      instantBookingOnly: false,
      eventType: '',
    });
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div className="min-h-[85vh] bg-slate-50 py-8">
      <RequestQuoteModal isOpen={isQuoteModalOpen} onClose={() => setIsQuoteModalOpen(false)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-3">
              <Building2 className="w-3.5 h-3.5 text-cyan-600" />
              <span>{language === 'bg' ? 'Каталог на изпълнители' : 'Vendors Directory'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-1">
              {language === 'bg' ? 'Намери изпълнители за събития' : 'Find Event Professionals'}
              {filters.city && ` ${language === 'bg' ? 'в' : 'in'} ${getCityDisplayName(filters.city, language)}`}
              {filters.category && ` · ${getCategoryDisplayName(filters.category, language)}`}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm">
              {language === 'bg'
                ? `Показване на ${filteredBusinesses.length} проверени изпълнители с директна резервация и ескроу защита.`
                : `Showing ${filteredBusinesses.length} verified vendors ready to make your celebration unforgettable.`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile Filter Drawer Trigger */}
            <button
              type="button"
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 font-bold text-xs text-slate-700"
              onClick={() => setShowMobileFilters(true)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{language === 'bg' ? 'Филтри' : 'Filters'}</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 cursor-pointer"
              onClick={() => setIsQuoteModalOpen(true)}
            >
              <Send className="w-4 h-4" />
              <span>{language === 'bg' ? 'Публикувай запитване' : 'Broadcast Request'}</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Search input & Sorting */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={
                language === 'bg'
                  ? 'Търсене по име, стил или ключова дума...'
                  : 'Search by name, style, or keyword...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
              {language === 'bg' ? 'Подреди:' : 'Sort:'}
            </span>
            <select
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="recommended">{language === 'bg' ? 'Препоръчани първо' : 'Recommended'}</option>
              <option value="rating">{language === 'bg' ? 'Най-висок рейтинг' : 'Highest Rating'}</option>
              <option value="priceAsc">{language === 'bg' ? 'Цена (възходящ)' : 'Price (Low to High)'}</option>
              <option value="priceDesc">{language === 'bg' ? 'Цена (низходящ)' : 'Price (High to Low)'}</option>
            </select>
          </div>
        </div>

        {/* Main Content: Sticky Sidebar + Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Panel */}
          <div className="hidden lg:block lg:col-span-3 sticky top-24">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={filteredBusinesses.length}
            />
          </div>

          {/* Cards Grid */}
          <div className="lg:col-span-9">
            {filteredBusinesses.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm">
                <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {language === 'bg' ? 'Няма намерени изпълнители' : 'No matching professionals found'}
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto mb-6">
                  {language === 'bg'
                    ? 'Опитайте да промените зададените филтри, града или ценовия диапазон.'
                    : 'Try loosening your search filters, changing city, or broadening the price range.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 transition border border-cyan-200 cursor-pointer"
                >
                  {language === 'bg' ? 'Изчисти филтрите' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredBusinesses.map((biz) => (
                  <BusinessCard key={biz.id} business={biz} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                {language === 'bg' ? 'Филтри' : 'Filters'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={filteredBusinesses.length}
            />
          </div>
        </div>
      )}
    </div>
  );
};
