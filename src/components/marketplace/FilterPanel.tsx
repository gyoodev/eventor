import React from 'react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';

export interface FilterState {
  category: string;
  city: string;
  maxPrice: number;
  minRating: number;
  verifiedOnly: boolean;
  instantBookingOnly: boolean;
  eventType: string;
}

interface FilterPanelProps {
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  totalResults,
}) => {
  const { language } = useTranslation();
  const categories = storage.getCategories();

  const getCategoryDisplayName = (name: string) => {
    if (language !== 'bg') return name;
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
    };
    return map[name] || name;
  };

  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h6 className="fw-bold text-dark mb-0">
            {language === 'bg' ? 'Филтриране' : 'Refine Search'}
          </h6>
          <span className="text-muted small">
            {totalResults} {language === 'bg' ? 'намерени резултата' : 'verified matches'}
          </span>
        </div>
        <button
          onClick={onReset}
          className="btn btn-link text-muted p-0 small text-decoration-none fw-semibold"
          style={{ fontSize: '0.8rem' }}
        >
          {language === 'bg' ? 'Изчисти всички' : 'Reset All'}
        </button>
      </div>

      {/* Category */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          {language === 'bg' ? 'Категория на услугата' : 'Service Category'}
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
        >
          <option value="">
            {language === 'bg' ? `Всички категории (${categories.length})` : `All Categories (${categories.length})`}
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {getCategoryDisplayName(c.name)}
            </option>
          ))}
        </select>
      </div>

      {/* Location / City */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          {language === 'bg' ? 'Локация / Град' : 'Location / City'}
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.city}
          onChange={(e) => onChange({ ...filters, city: e.target.value })}
        >
          <option value="">{language === 'bg' ? 'Цяла България' : 'All Bulgaria'}</option>
          <option value="Sofia">{language === 'bg' ? 'София' : 'Sofia'}</option>
          <option value="Plovdiv">{language === 'bg' ? 'Пловдив' : 'Plovdiv'}</option>
          <option value="Varna">{language === 'bg' ? 'Варна' : 'Varna'}</option>
          <option value="Burgas">{language === 'bg' ? 'Бургас' : 'Burgas'}</option>
          <option value="Ruse">{language === 'bg' ? 'Русе' : 'Ruse'}</option>
          <option value="Veliko Tarnovo">{language === 'bg' ? 'Велико Търново' : 'Veliko Tarnovo'}</option>
        </select>
      </div>

      {/* Event Type */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          {language === 'bg' ? 'Тип събитие' : 'Event Type'}
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.eventType}
          onChange={(e) => onChange({ ...filters, eventType: e.target.value })}
        >
          <option value="">{language === 'bg' ? 'Всички събития' : 'Any Event Type'}</option>
          <option value="Wedding">{language === 'bg' ? 'Сватба' : 'Wedding'}</option>
          <option value="Birthday">{language === 'bg' ? 'Рожден ден' : 'Birthday'}</option>
          <option value="Corporate Event">{language === 'bg' ? 'Корпоративно събитие' : 'Corporate Event'}</option>
          <option value="Party">{language === 'bg' ? 'Парти' : 'Party'}</option>
          <option value="Baptism">{language === 'bg' ? 'Кръщене' : 'Baptism'}</option>
          <option value="Anniversary">{language === 'bg' ? 'Годишнина' : 'Anniversary'}</option>
        </select>
      </div>

      {/* Maximum Price Slider */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <label className="form-label fw-bold small text-uppercase text-muted mb-0" style={{ fontSize: '0.75rem' }}>
            {language === 'bg' ? 'Макс. начална цена' : 'Max Starting Price'}
          </label>
          <span className="fw-bold text-primary">€{filters.maxPrice}</span>
        </div>
        <input
          type="range"
          className="form-range"
          min="50"
          max="4000"
          step="50"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
        />
        <div className="d-flex justify-content-between text-muted small" style={{ fontSize: '0.7rem' }}>
          <span>€50</span>
          <span>€4,000+</span>
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          {language === 'bg' ? 'Рейтинг от клиенти' : 'Customer Rating'}
        </label>
        <div className="d-flex flex-column gap-2">
          {[
            { label: language === 'bg' ? 'Всички оценки' : 'Any Rating', value: 0 },
            { label: language === 'bg' ? '★ 4.5 и нагоре' : '★ 4.5 & above', value: 4.5 },
            { label: language === 'bg' ? '★ 4.8 и нагоре (Топ препоръчани)' : '★ 4.8 & above (Top Rated)', value: 4.8 },
          ].map((r) => (
            <div className="form-check" key={r.value}>
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id={`rating-${r.value}`}
                checked={filters.minRating === r.value}
                onChange={() => onChange({ ...filters, minRating: r.value })}
              />
              <label className="form-check-label small text-dark" htmlFor={`rating-${r.value}`}>
                {r.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Trust & Features Switches */}
      <div className="mb-4 pt-3 border-top">
        <div className="form-check form-switch mb-2.5">
          <input
            className="form-check-input"
            type="checkbox"
            id="verifiedOnly"
            checked={filters.verifiedOnly}
            onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
          />
          <label className="form-check-label small fw-semibold text-dark" htmlFor="verifiedOnly">
            {language === 'bg' ? 'Само проверени бизнеси' : 'Verified Businesses Only'}
          </label>
        </div>

        <div className="form-check form-switch">
          <input
            className="form-check-input"
            type="checkbox"
            id="instantBookingOnly"
            checked={filters.instantBookingOnly}
            onChange={(e) => onChange({ ...filters, instantBookingOnly: e.target.checked })}
          />
          <label className="form-check-label small fw-semibold text-dark" htmlFor="instantBookingOnly">
            {language === 'bg' ? 'С директна резервация' : 'Instant Booking Available'}
          </label>
        </div>
      </div>
    </div>
  );
};
