import React from 'react';
import {
  BULGARIAN_PROVINCES,
  BULGARIAN_CITIES,
  POPULAR_BULGARIAN_CITIES,
  getCitiesByProvince,
} from '../../data/bulgariaLocations';

export interface CitySelectProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  includeAllOption?: boolean;
  allOptionLabel?: string;
  className?: string;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
  provinceFilter?: string; // Optional: filter cities to a specific province
  showOnlyPopularFirst?: boolean;
}

export const CitySelect: React.FC<CitySelectProps> = ({
  value,
  onChange,
  language = 'bg',
  includeAllOption = false,
  allOptionLabel,
  className = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none',
  id,
  name,
  required = false,
  disabled = false,
  style,
  provinceFilter,
  showOnlyPopularFirst = true,
}) => {
  const isBg = language === 'bg';

  // If a specific province filter is provided, only show cities in that province
  const displayedProvinces = provinceFilter
    ? BULGARIAN_PROVINCES.filter(
        (p) =>
          p.id.toLowerCase() === provinceFilter.toLowerCase() ||
          p.nameBg.toLowerCase() === provinceFilter.toLowerCase() ||
          p.nameEn.toLowerCase() === provinceFilter.toLowerCase()
      )
    : BULGARIAN_PROVINCES;

  return (
    <select
      id={id}
      name={name}
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      disabled={disabled}
      style={style}
    >
      {includeAllOption && (
        <option value="">
          {allOptionLabel || (isBg ? 'Цяла България' : 'All Bulgaria')}
        </option>
      )}

      {/* Popular Cities Section (only when not filtering by single province) */}
      {showOnlyPopularFirst && !provinceFilter && (
        <optgroup label={isBg ? '★ Популярни дестинации' : '★ Popular Destinations'}>
          {POPULAR_BULGARIAN_CITIES.map((city) => (
            <option key={`pop-${city.id}`} value={city.id}>
              {isBg ? city.nameBg : city.nameEn}
            </option>
          ))}
        </optgroup>
      )}

      {/* All 28 Provinces & Cities */}
      {displayedProvinces.map((province) => {
        const cities = getCitiesByProvince(province.id);
        if (cities.length === 0) return null;

        return (
          <optgroup
            key={province.id}
            label={isBg ? province.nameBg : province.nameEn}
          >
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {isBg ? city.nameBg : city.nameEn}
              </option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
};

export interface ProvinceSelectProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  includeAllOption?: boolean;
  allOptionLabel?: string;
  className?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export const ProvinceSelect: React.FC<ProvinceSelectProps> = ({
  value,
  onChange,
  language = 'bg',
  includeAllOption = true,
  allOptionLabel,
  className = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none',
  id,
  name,
  disabled = false,
  style,
}) => {
  const isBg = language === 'bg';

  return (
    <select
      id={id}
      name={name}
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      style={style}
    >
      {includeAllOption && (
        <option value="">
          {allOptionLabel || (isBg ? 'Всички 28 области' : 'All 28 Provinces')}
        </option>
      )}
      {BULGARIAN_PROVINCES.map((p) => (
        <option key={p.id} value={p.id}>
          {isBg ? p.nameBg : p.nameEn}
        </option>
      ))}
    </select>
  );
};
