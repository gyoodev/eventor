import React, { useState, useMemo, useEffect } from 'react';
import { useAvailability } from '../../components/events/Availability';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Send,
  Sparkles,
  X,
  Building2,
  ArrowUpDown,
  Layers,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { FilterPanel, FilterState } from '../../components/marketplace/FilterPanel';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { useTranslation } from '../../i18n/LanguageContext';
import { getCityDisplayName } from '../../data/bulgariaLocations';
import { PageHero } from '../../components/ui/PageHero';
import { AnimatedIcon, IconOrb } from '../../components/ui/AnimatedIcon';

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

function priceRange(params: URLSearchParams) {
  const maximum = Number(params.get('maxPrice'));
  if (Number.isFinite(maximum) && maximum >= 50) return { minPrice: 0, maxPrice: maximum };
  switch (params.get('budget')) {
    case '0-500': return { minPrice: 0, maxPrice: 500 };
    case '500-1000': return { minPrice: 500, maxPrice: 1000 };
    case '1000-2000': return { minPrice: 1000, maxPrice: 2000 };
    case '2000+': return { minPrice: 2000, maxPrice: Infinity };
    default: return { minPrice: 0, maxPrice: Infinity };
  }
}

export const BrowseBusinessesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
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
    date: searchParams.get('date') || '',
    ...priceRange(searchParams),
    minRating: 0,
    verifiedOnly: false,
    instantBookingOnly: false,
    eventType: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const {busy,loading:checking,failed:checkFailed} = useAvailability(filters.date);

  // Sync with searchParams
  useEffect(() => {
    const cat = searchParams.get('category');
    const city = searchParams.get('city');
    setFilters((prev) => ({
      ...prev,
      category: cat !== null ? cat : '',
      city: city !== null ? city : '',
      date: searchParams.get('date') || '',
      ...priceRange(searchParams),
    }));
  }, [searchParams]);

  const filteredBusinesses = useMemo(() => {
    return businesses
      .filter((b) => {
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

        if (filters.date && (busy.has(b.id) || b.blockedDates?.includes(filters.date))) return false;
        if (filters.eventType && !b.portfolio?.some(item => {
          if (item.category === filters.eventType) return true;
          if (filters.eventType === 'Baptism') return /baptism|christening|кръщен/i.test(item.caption);
          if (filters.eventType === 'Anniversary') return /anniversary|годишнина|юбилей/i.test(item.caption);
          return false;
        })) return false;
        if (b.startingPrice < filters.minPrice || b.startingPrice > filters.maxPrice) {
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
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'priceAsc') return a.startingPrice - b.startingPrice;
        if (sortBy === 'priceDesc') return b.startingPrice - a.startingPrice;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [businesses, searchQuery, filters, sortBy,busy]);

  const handleResetFilters = () => {
    setFilters({
      category: '',
      city: '',
      date: '',
      minPrice: 0,
      maxPrice: Infinity,
      minRating: 0,
      verifiedOnly: false,
      instantBookingOnly: false,
      eventType: '',
    });
    setSearchQuery('');
    setSearchParams({});
  };

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.city ? 1 : 0) +
    (filters.date ? 1 : 0) +
    (filters.eventType ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.instantBookingOnly ? 1 : 0) +
    (filters.minPrice || Number.isFinite(filters.maxPrice) ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <RequestQuoteModal isOpen={isQuoteModalOpen} onClose={() => setIsQuoteModalOpen(false)} />

      <PageHero
        eyebrow={isBg ? 'Каталог на изпълнители' : 'Vendors Directory'}
        eyebrowIcon={Sparkles}
        icon={Building2}
        tone="cyan"
        title={
          <>
            {isBg ? 'Намери изпълнители за събития' : 'Find Event Professionals'}
            {filters.city && (
              <span className="block mt-1 text-base sm:text-lg font-bold text-slate-500">
                {isBg ? 'в' : 'in'} {getCityDisplayName(filters.city, language)}
              </span>
            )}
            {filters.category && (
              <span className="ep-text-gradient block mt-1 text-base sm:text-xl font-extrabold">
                {getCategoryDisplayName(filters.category, language)}
              </span>
            )}
          </>
        }
        description={
          isBg
            ? `Намерени профили: ${filteredBusinesses.length}. Сравнете цени, портфолиа и отзиви.`
            : `${filteredBusinesses.length} results. Compare starting prices, portfolios and reviews.`
        }
        breadcrumbs={[
          { label: isBg ? 'Начало' : 'Home', to: '/' },
          { label: isBg ? 'Изпълнители' : 'Vendors' },
        ]}
        actions={
          <>
            <button
              type="button"
              className="lg:hidden inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white/80 font-bold text-xs text-slate-700 shadow-sm cursor-pointer"
              onClick={() => setShowMobileFilters(true)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{isBg ? 'Филтри' : 'Filters'}</span>
              {activeFilterCount > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-cyan-600 text-white text-[10px] font-black flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="btn-primary-modern inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl font-extrabold text-xs sm:text-sm cursor-pointer"
              onClick={() => setIsQuoteModalOpen(true)}
            >
              <AnimatedIcon icon={Send} size="sm" animation="hover" />
              <span>{isBg ? 'Публикувай запитване' : 'Broadcast Request'}</span>
              <Sparkles className="w-3.5 h-3.5 opacity-70" />
            </button>
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        {/* Toolbar: Search input & Sorting */}
        {filters.date && <p role="status" className="ep-card mb-3 p-3 text-sm text-slate-700">
          {filters.date} · {checking ? '…' : checkFailed ? (isBg?'Неуспешна проверка на резервациите.':'Live availability unavailable.')
          : (isBg?'Заетите и временно запазените дати са скрити.':'Booked and temporarily reserved dates are hidden.')}
        </p>}
        <div className="ep-glass p-3.5 sm:p-4 rounded-3xl mb-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-cyan-600 transition-colors" />
            <input
              type="text"
              placeholder={
                isBg
                  ? 'Търсене по име, стил или ключова дума...'
                  : 'Search by name, style, or keyword...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ep-input !pl-11 !py-2.5 !rounded-2xl"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 justify-between sm:justify-end">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">
              <AnimatedIcon icon={ArrowUpDown} size="xs" animation="none" className="text-cyan-600" />
              {isBg ? 'Подреди:' : 'Sort:'}
            </span>
            <select
              className="ep-input !w-auto !py-2.5 !rounded-2xl !text-xs cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="recommended">{isBg ? 'Препоръчани първо' : 'Recommended'}</option>
              <option value="rating">{isBg ? 'Най-висок рейтинг' : 'Highest Rating'}</option>
              <option value="priceAsc">{isBg ? 'Цена (възходящ)' : 'Price (Low to High)'}</option>
              <option value="priceDesc">{isBg ? 'Цена (низходящ)' : 'Price (High to Low)'}</option>
            </select>
          </div>
        </div>

        {/* Main Content: Sticky Sidebar + Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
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
              <div className="relative bg-white rounded-[2rem] p-12 text-center border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="ep-mesh absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
                <div className="relative">
                  <div className="flex justify-center mb-5">
                    <IconOrb icon={Building2} tone="slate" size="xl" animation="float" pulse />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight">
                    {isBg ? 'Няма намерени изпълнители' : 'No matching professionals found'}
                  </h3>
                  <p className="text-slate-500 text-sm max-w-md mx-auto mb-7 leading-relaxed">
                    {isBg
                      ? 'Опитайте да промените зададените филтри, града или ценовия диапазон.'
                      : 'Try loosening your search filters, changing city, or broadening the price range.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn-primary-modern px-6 py-3 rounded-2xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Layers className="w-4 h-4" />
                    {isBg ? 'Изчисти филтрите' : 'Reset Filters'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4 px-1">
                  <p className="text-xs font-bold text-slate-500">
                    <span className="text-cyan-700 font-black">{filteredBusinesses.length}</span>{' '}
                    {isBg ? 'резултата' : 'results'}
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-[11px] font-bold text-cyan-700 hover:underline cursor-pointer"
                    >
                      {isBg ? 'Изчисти всички филтри' : 'Clear all filters'} ({activeFilterCount})
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
                  {filteredBusinesses.map((biz) => (
                    <BusinessCard key={biz.id} business={biz} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="relative ml-auto w-full max-w-sm bg-slate-50 h-full shadow-2xl p-5 overflow-y-auto z-10 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <IconOrb icon={SlidersHorizontal} tone="cyan" size="sm" animation="none" />
                {isBg ? 'Филтри' : 'Filters'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={filteredBusinesses.length}
            />
            <button
              type="button"
              onClick={() => setShowMobileFilters(false)}
              className="btn-primary-modern w-full py-3.5 rounded-2xl text-sm font-extrabold cursor-pointer"
            >
              {isBg ? `Покажи ${filteredBusinesses.length} резултата` : `Show ${filteredBusinesses.length} results`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
