import React from 'react';
import { SlidersHorizontal, RotateCcw, Star, CheckCircle2, Zap } from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../common/CitySelect';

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
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">
              {language === 'bg' ? 'Филтриране' : 'Refine Search'}
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {totalResults} {language === 'bg' ? 'намерени профила' : 'verified matches'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{language === 'bg' ? 'Изчисти' : 'Reset'}</span>
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          {language === 'bg' ? 'Категория на услугата' : 'Service Category'}
        </label>
        <select
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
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
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          {language === 'bg' ? 'Локация / Град' : 'Location / City'}
        </label>
        <CitySelect
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
          value={filters.city}
          onChange={(val) => onChange({ ...filters, city: val })}
          language={language}
          includeAllOption={true}
          allOptionLabel={language === 'bg' ? 'Цяла България (Всички градове)' : 'All Bulgaria (All Cities)'}
        />
      </div>

      {/* Event Type */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          {language === 'bg' ? 'Тип събитие' : 'Event Type'}
        </label>
        <select
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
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
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {language === 'bg' ? 'Макс. начална цена' : 'Max Starting Price'}
          </label>
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-cyan-50 text-cyan-700 border border-cyan-200">
            €{filters.maxPrice}
          </span>
        </div>
        <input
          type="range"
          min="50"
          max="4000"
          step="50"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-semibold mt-1">
          <span>€50</span>
          <span>€4,000+</span>
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          {language === 'bg' ? 'Минимален рейтинг' : 'Minimum Rating'}
        </label>
        <div className="space-y-2">
          {[
            { label: language === 'bg' ? 'Всички оценки' : 'Any Rating', value: 0 },
            { label: language === 'bg' ? '★ 4.5 и нагоре' : '★ 4.5 & above', value: 4.5 },
            { label: language === 'bg' ? '★ 4.8 и нагоре (Топ препоръчани)' : '★ 4.8 & above (Top Rated)', value: 4.8 },
          ].map((r) => (
            <label
              key={r.value}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                filters.minRating === r.value
                  ? 'bg-cyan-50 border-cyan-300 text-cyan-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === r.value}
                onChange={() => onChange({ ...filters, minRating: r.value })}
                className="accent-cyan-600"
              />
              <span>{r.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Trust & Features Switches */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        {/* Verified Only */}
        <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-slate-100 transition">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-800">
              {language === 'bg' ? 'Само проверени бизнеси' : 'Verified Vendors Only'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
            className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 accent-cyan-600 cursor-pointer"
          />
        </label>

        {/* Instant Booking */}
        <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-slate-100 transition">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-800">
              {language === 'bg' ? 'С директна резервация' : 'Instant Booking Available'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={filters.instantBookingOnly}
            onChange={(e) => onChange({ ...filters, instantBookingOnly: e.target.checked })}
            className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 accent-cyan-600 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
