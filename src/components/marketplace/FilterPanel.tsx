import React from 'react';
import { CATEGORIES } from '../../services/mockData';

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
  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h5 className="fw-bold text-dark mb-0">Filters</h5>
          <span className="text-muted small">{totalResults} providers found</span>
        </div>
        <button
          onClick={onReset}
          className="btn btn-sm btn-link text-primary text-decoration-none p-0 fw-semibold"
        >
          Reset All
        </button>
      </div>

      {/* Category */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          Service Category
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories (18)</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Location / City */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          Location / City
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.city}
          onChange={(e) => onChange({ ...filters, city: e.target.value })}
        >
          <option value="">All Bulgaria</option>
          <option value="Sofia">Sofia</option>
          <option value="Plovdiv">Plovdiv</option>
          <option value="Varna">Varna</option>
          <option value="Burgas">Burgas</option>
          <option value="Ruse">Ruse</option>
          <option value="Veliko Tarnovo">Veliko Tarnovo</option>
        </select>
      </div>

      {/* Event Type */}
      <div className="mb-4">
        <label className="form-label fw-bold small text-uppercase text-muted" style={{ fontSize: '0.75rem' }}>
          Event Type
        </label>
        <select
          className="form-select rounded-3 border-light-subtle shadow-none"
          value={filters.eventType}
          onChange={(e) => onChange({ ...filters, eventType: e.target.value })}
        >
          <option value="">Any Event Type</option>
          <option value="Wedding">Wedding</option>
          <option value="Birthday">Birthday</option>
          <option value="Corporate Event">Corporate Event</option>
          <option value="Party">Party</option>
          <option value="Baptism">Baptism</option>
          <option value="Anniversary">Anniversary</option>
        </select>
      </div>

      {/* Maximum Price Slider */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <label className="form-label fw-bold small text-uppercase text-muted mb-0" style={{ fontSize: '0.75rem' }}>
            Max Starting Price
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
          Customer Rating
        </label>
        <div className="d-flex flex-column gap-2">
          {[
            { label: 'Any Rating', value: 0 },
            { label: '★ 4.5 & above', value: 4.5 },
            { label: '★ 4.8 & above (Top Rated)', value: 4.8 },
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
            Verified Businesses Only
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
            Instant Booking Available
          </label>
        </div>
      </div>
    </div>
  );
};
