import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
      if (filters.category && b.categoryName !== filters.category) return false;

      // City
      if (filters.city) {
        const targetCity = filters.city.trim().toLowerCase();
        const bCity = (b.city || '').trim().toLowerCase();
        const cityMatch =
          bCity === targetCity ||
          getCityDisplayName(b.city, 'bg').toLowerCase() === getCityDisplayName(filters.city, 'bg').toLowerCase() ||
          getCityDisplayName(b.city, 'en').toLowerCase() === getCityDisplayName(filters.city, 'en').toLowerCase() ||
          bCity.includes(targetCity) ||
          targetCity.includes(bCity);
        if (!cityMatch) return false;
      }

      // Max price
      if (b.startingPrice > filters.maxPrice) return false;

      // Rating
      if (filters.minRating > 0 && b.rating < filters.minRating) return false;

      // Verified
      if (filters.verifiedOnly && !b.verified) return false;

      // Instant booking
      if (filters.instantBookingOnly && !b.instantBooking) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'priceAsc') return a.startingPrice - b.startingPrice;
      if (sortBy === 'priceDesc') return b.startingPrice - a.startingPrice;
      // Recommended: featured first, then rating
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return b.rating - a.rating;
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
    <div className="py-4 bg-light" style={{ minHeight: '85vh' }}>
      <RequestQuoteModal isOpen={isQuoteModalOpen} onClose={() => setIsQuoteModalOpen(false)} />

      <div className="container">
        {/* Header Breadcrumb & Title */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {language === 'bg' ? 'Намери изпълнители за събития' : 'Find Event Professionals'}
              {filters.city && ` ${language === 'bg' ? 'в' : 'in'} ${getCityDisplayName(filters.city, language)}`}
              {filters.category && ` · ${getCategoryDisplayName(filters.category, language)}`}
            </h1>
            <p className="text-muted small mb-0">
              {language === 'bg'
                ? `Показване на ${filteredBusinesses.length} проверени изпълнители, готови да направят празника ви незабравим.`
                : `Showing ${filteredBusinesses.length} verified vendors ready to make your celebration unforgettable.`}
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 w-100 w-md-auto">
            {/* Mobile Filter Drawer Trigger */}
            <button
              className="btn btn-outline-dark rounded-pill px-3 py-2 d-lg-none d-flex align-items-center gap-2 flex-grow-1"
              onClick={() => setShowMobileFilters(true)}
            >
              <i className="bi bi-sliders"></i>
              <span>{language === 'bg' ? 'Филтри' : 'Filters'} ({Object.values(filters).filter(Boolean).length})</span>
            </button>

            <button
              className="btn btn-primary rounded-pill px-3 py-2 fw-semibold shadow-xs d-flex align-items-center gap-2 text-nowrap"
              onClick={() => setIsQuoteModalOpen(true)}
            >
              <i className="bi bi-send-fill"></i>
              <span>{language === 'bg' ? 'Публикувай запитване' : 'Broadcast Request'}</span>
            </button>
          </div>
        </div>

        {/* Search Input & Sort Toolbar */}
        <div className="bg-white p-3 rounded-4 shadow-sm border border-light mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-md-7 col-12">
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted rounded-start-pill ps-3">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-light border-start-0 shadow-none rounded-end-pill"
                  placeholder={
                    language === 'bg'
                      ? 'Търси по име, специалност, ключови думи (напр. дрон, шоу програма)...'
                      : 'Search by name, specialty, keywords (e.g. drone, live cooking)...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-5 col-12 d-flex justify-content-md-end align-items-center gap-2">
              <span className="text-muted small text-nowrap">{language === 'bg' ? 'Сортиране:' : 'Sort by:'}</span>
              <select
                className="form-select form-select-sm rounded-pill border-light-subtle shadow-none"
                style={{ maxWidth: 200 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
              >
                <option value="recommended">{language === 'bg' ? 'Препоръчани' : 'Recommended'}</option>
                <option value="rating">{language === 'bg' ? 'Най-висока оценка' : 'Highest Rated'}</option>
                <option value="priceAsc">{language === 'bg' ? 'Цена: Възходяща' : 'Price: Low to High'}</option>
                <option value="priceDesc">{language === 'bg' ? 'Цена: Низходяща' : 'Price: High to Low'}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Grid & Left Sidebar */}
        <div className="row g-4">
          {/* Desktop Filter Sidebar */}
          <div className="col-lg-3 d-none d-lg-block">
            <div className="position-sticky" style={{ top: '90px' }}>
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onReset={handleResetFilters}
                totalResults={filteredBusinesses.length}
              />
            </div>
          </div>

          {/* Results Grid */}
          <div className="col-lg-9 col-12">
            {filteredBusinesses.length === 0 ? (
              <EmptyState
                icon="bi-search"
                title={language === 'bg' ? 'Не са открити изпълнители' : 'No matching professionals found'}
                description={
                  language === 'bg'
                    ? 'Опитайте да разширите филтрите, да изберете друг град или ценови диапазон, или публикувайте отворено запитване.'
                    : 'Try broadening your filters, choosing a different city or price range, or post an open request to let businesses contact you.'
                }
                actionText={language === 'bg' ? 'Изчисти всички филтри' : 'Reset All Filters'}
                onAction={handleResetFilters}
              />
            ) : (
              <div className="row g-4">
                {filteredBusinesses.map((biz) => (
                  <div className="col-md-6 col-12" key={biz.id}>
                    <BusinessCard business={biz} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Offcanvas Filter Drawer */}
      {showMobileFilters && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1060 }}
          onClick={() => setShowMobileFilters(false)}
        >
          <div
            className="position-absolute end-0 top-0 h-100 bg-white p-4 shadow-2xl overflow-y-auto"
            style={{ width: '85%', maxWidth: '380px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{language === 'bg' ? 'Филтри' : 'Filters'}</h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowMobileFilters(false)}
              ></button>
            </div>
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={filteredBusinesses.length}
            />
            <div className="mt-4">
              <button
                className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold"
                onClick={() => setShowMobileFilters(false)}
              >
                {language === 'bg'
                  ? `Приложи филтри (${filteredBusinesses.length})`
                  : `Apply Filters (${filteredBusinesses.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
