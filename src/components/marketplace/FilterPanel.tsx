import React from 'react';
import { SlidersHorizontal, RotateCcw, CheckCircle2, Zap } from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../common/CitySelect';
import { AnimatedIcon, IconOrb } from '../ui/AnimatedIcon';

export interface FilterState {
  category: string;
  city: string;
  date: string;
  minPrice: number;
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
  const [sliderLimit, setSliderLimit] = React.useState(4000);
  React.useEffect(() => {
    if (Number.isFinite(filters.maxPrice)) {
      setSliderLimit(limit => Math.max(limit, Math.ceil(filters.maxPrice / 50) * 50 + 50));
    }
  }, [filters.maxPrice]);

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

  const labelClass = 'block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 mb-2';

  return (
    <div className="ep-card p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <IconOrb icon={SlidersHorizontal} tone="cyan" size="sm" animation="hover" />
          <div className="min-w-0">
            <h3 className="font-extrabold text-sm text-slate-900 truncate">
              {language === 'bg' ? 'Филтриране' : 'Refine Search'}
            </h3>
            <span className="text-[11px] text-slate-500 font-semibold">
              {totalResults} {language === 'bg' ? 'намерени профила' : 'matches'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="group inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3 h-3 transition-transform group-hover:-rotate-180 duration-500" />
          <span>{language === 'bg' ? 'Изчисти' : 'Reset'}</span>
        </button>
      </div>

      {/* Category */}
      <div>
        <label className={labelClass}>{language === 'bg' ? 'Категория на услугата' : 'Service Category'}</label>
        <select
          className="ep-input cursor-pointer"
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
        <label className={labelClass}>{language === 'bg' ? 'Локация / Град' : 'Location / City'}</label>
        <CitySelect
          className="ep-input cursor-pointer"
          value={filters.city}
          onChange={(val) => onChange({ ...filters, city: val })}
          language={language}
          includeAllOption={true}
          allOptionLabel={language === 'bg' ? 'Цяла България (Всички градове)' : 'All Bulgaria (All Cities)'}
        />
      </div>

      {/* Event Type */}
      <label className={labelClass}>
        {language === 'bg' ? 'Дата' : 'Event date'}
        <input type="date" className="ep-input mt-2" value={filters.date}
          onChange={e => onChange({ ...filters, date: e.target.value })} />
      </label>
      <div>
        <label className={labelClass}>{language === 'bg' ? 'Събития в портфолиото' : 'Portfolio event type'}</label>
        <select
          className="ep-input cursor-pointer"
          value={filters.eventType}
          onChange={(e) => onChange({ ...filters, eventType: e.target.value })}
        >
          <option value="">{language === 'bg' ? 'Всички събития' : 'Any Event Type'}</option>
          <option value="Wedding">{language === 'bg' ? 'Сватба' : 'Wedding'}</option>
          <option value="Birthday">{language === 'bg' ? 'Рожден ден' : 'Birthday'}</option>
          <option value="Corporate">{language === 'bg' ? 'Корпоративно събитие' : 'Corporate Event'}</option>
          <option value="Party">{language === 'bg' ? 'Парти' : 'Party'}</option>
          <option value="Baptism">{language === 'bg' ? 'Кръщене' : 'Baptism'}</option>
          <option value="Anniversary">{language === 'bg' ? 'Годишнина' : 'Anniversary'}</option>
          <option value="Other">{language === 'bg' ? 'Други' : 'Other'}</option>
        </select>
      </div>

      {/* Maximum Price Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className={labelClass + ' !mb-0'}>{language === 'bg' ? 'Макс. начална цена' : 'Max Starting Price'}</label>
          <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-black font-mono bg-cyan-50 text-cyan-700 border border-cyan-200">
            {Number.isFinite(filters.maxPrice)
              ? `${filters.minPrice ? `€${filters.minPrice} – ` : ''}€${filters.maxPrice}`
              : filters.minPrice ? `€${filters.minPrice}+` : language === 'bg' ? 'Без лимит' : 'Any'}
          </span>
        </div>
        <div className="relative pt-1">
          <input
            type="range"
            min="50"
            max={sliderLimit}
            step="50"
            value={Math.min(filters.maxPrice, sliderLimit)}
            onChange={(e) => onChange({ ...filters, minPrice: 0, maxPrice: Number(e.target.value) === sliderLimit ? Infinity : Number(e.target.value) })}
            className="w-full h-2 rounded-full appearance-none cursor-pointer accent-cyan-600 bg-slate-100"
            aria-label={language === 'bg' ? 'Максимална цена' : 'Max price'}
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
            <span>€50</span>
            <span>€{sliderLimit.toLocaleString()}+</span>
          </div>
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <label className={labelClass}>{language === 'bg' ? 'Минимален рейтинг' : 'Minimum Rating'}</label>
        <div className="grid grid-cols-1 gap-1.5">
          {[
            { label: language === 'bg' ? 'Всички оценки' : 'Any Rating', value: 0 },
            { label: language === 'bg' ? '★ 4.5 и нагоре' : '★ 4.5 & above', value: 4.5 },
            { label: language === 'bg' ? '★ 4.8 и нагоре (Топ)' : '★ 4.8 & above (Top Rated)', value: 4.8 },
          ].map((r) => {
            const active = filters.minRating === r.value;
            return (
              <label
                key={r.value}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-r from-cyan-50 to-teal-50 border-cyan-300 text-cyan-900 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200/80 text-slate-600 hover:bg-white hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="minRating"
                  checked={active}
                  onChange={() => onChange({ ...filters, minRating: r.value })}
                  className="accent-cyan-600"
                />
                <span>{r.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Trust & Features Switches */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <label className="group flex items-center justify-between px-3 py-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 cursor-pointer hover:bg-white hover:border-emerald-200 transition-all">
          <span className="flex items-center gap-2">
            <AnimatedIcon icon={CheckCircle2} size="sm" animation="hover" className="text-emerald-600" />
            <span className="text-xs font-bold text-slate-800">
              {language === 'bg' ? 'Само проверени бизнеси' : 'Verified Vendors Only'}
            </span>
          </span>
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
            className="w-4 h-4 rounded accent-cyan-600 cursor-pointer"
          />
        </label>

        <label className="group flex items-center justify-between px-3 py-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 cursor-pointer hover:bg-white hover:border-amber-200 transition-all">
          <span className="flex items-center gap-2">
            <AnimatedIcon icon={Zap} size="sm" animation="hover" className="text-amber-500" />
            <span className="text-xs font-bold text-slate-800">
              {language === 'bg' ? 'С директна резервация' : 'Instant Booking'}
            </span>
          </span>
          <input
            type="checkbox"
            checked={filters.instantBookingOnly}
            onChange={(e) => onChange({ ...filters, instantBookingOnly: e.target.checked })}
            className="w-4 h-4 rounded accent-cyan-600 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
