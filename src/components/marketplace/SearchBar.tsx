import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Coins, Sparkles, ArrowRight } from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../common/CitySelect';
import { AnimatedIcon } from '../ui/AnimatedIcon';

interface SearchBarProps {
  initialCategory?: string;
  initialCity?: string;
  initialDate?: string;
  initialBudget?: string;
  onSearch?: (params: { category: string; city: string; date: string; budget: string }) => void;
  compact?: boolean;
  showTrendingTags?: boolean;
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

export const SearchBar: React.FC<SearchBarProps> = ({
  initialCategory = '',
  initialCity = '',
  initialDate = '',
  initialBudget = '',
  onSearch,
  compact = false,
  showTrendingTags = true,
}) => {
  const { language } = useTranslation();
  const fieldId = React.useId();
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState(initialCity);
  const [date, setDate] = useState(initialDate);
  const [budget, setBudget] = useState(initialBudget);
  const navigate = useNavigate();
  const categories = storage.getCategories();

  const handleExecuteSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ category, city, date, budget });
    } else {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (city) params.set('city', city);
      if (date) params.set('date', date);
      if (budget) params.set('budget', budget);
      navigate(`/businesses?${params.toString()}`);
    }
  };

  const trendingTags = [
    { label: language === 'bg' ? 'Сватбени фотографи' : 'Wedding Photographers', cat: 'Photography' },
    { label: language === 'bg' ? 'DJ & Музика' : 'DJs & Music', cat: 'DJs & Music' },
    { label: language === 'bg' ? 'Локации и зали' : 'Venues', cat: 'Venues' },
    { label: language === 'bg' ? 'Кетъринг' : 'Catering', cat: 'Catering' },
    { label: language === 'bg' ? 'Декорация и цветя' : 'Decor & Flowers', cat: 'Decor & Flowers' },
  ];

  const labelClass = 'block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 mb-0.5 truncate';
  const fieldClass = 'w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 focus:outline-none focus:ring-0 cursor-pointer truncate';

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Main Command-Bar Search Container */}
      <form
        onSubmit={handleExecuteSearch}
        className={`ep-glass group relative rounded-[2rem] p-2.5 sm:p-2.5 shadow-2xl shadow-cyan-950/10 ring-1 ring-white/70 focus-within:ring-2 focus-within:ring-cyan-400/50 focus-within:shadow-cyan-500/15 transition-all duration-300 ${
          compact ? '!py-1.5' : ''
        }`}
      >
        {/* Soft top highlight */}
        <div className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1.2fr_1fr_1.15fr_auto] items-center gap-1 lg:gap-0">
          {/* 1. Category Selector */}
          <div className="group/field flex items-center gap-3 px-4 py-2.5 lg:py-2 rounded-2xl hover:bg-white/60 transition-colors">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-50 to-teal-50 border border-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
              <AnimatedIcon icon={Search} size="sm" animation="hover" />
            </span>
            <div className="flex-1 min-w-0">
              <label htmlFor={`${fieldId}-category`} className={labelClass}>
                {language === 'bg' ? 'Услуга' : 'Service'}
              </label>
              <select id={`${fieldId}-category`} className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">{language === 'bg' ? 'Всички категории' : 'All Categories'}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {getCategoryDisplayName(c.name, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. City Selector */}
          <div className="group/field flex items-center gap-3 px-4 py-2.5 lg:py-2 rounded-2xl hover:bg-white/60 transition-colors lg:border-l lg:border-slate-200/60">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-100 text-rose-500 flex items-center justify-center shrink-0">
              <AnimatedIcon icon={MapPin} size="sm" animation="hover" />
            </span>
            <div className="flex-1 min-w-0">
              <label htmlFor={`${fieldId}-city`} className={labelClass}>{language === 'bg' ? 'Град' : 'Location'}</label>
              <CitySelect
                id={`${fieldId}-city`}
                className={fieldClass}
                value={city}
                onChange={(val) => setCity(val)}
                language={language}
                includeAllOption={true}
                allOptionLabel={language === 'bg' ? 'Цяла България' : 'All Bulgaria'}
              />
            </div>
          </div>

          {/* 3. Event Date */}
          <div className="group/field flex items-center gap-3 px-4 py-2.5 lg:py-2 rounded-2xl hover:bg-white/60 transition-colors lg:border-l lg:border-slate-200/60">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 text-indigo-500 flex items-center justify-center shrink-0">
              <AnimatedIcon icon={Calendar} size="sm" animation="hover" />
            </span>
            <div className="flex-1 min-w-0">
              <label htmlFor={`${fieldId}-date`} className={labelClass}>{language === 'bg' ? 'Дата' : 'Event Date'}</label>
              <input id={`${fieldId}-date`} type="date" className={fieldClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {/* 4. Budget */}
          <div className="group/field flex items-center gap-3 px-4 py-2.5 lg:py-2 rounded-2xl hover:bg-white/60 transition-colors lg:border-l lg:border-slate-200/60">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <AnimatedIcon icon={Coins} size="sm" animation="hover" />
            </span>
            <div className="flex-1 min-w-0">
              <label htmlFor={`${fieldId}-budget`} className={labelClass}>{language === 'bg' ? 'Бюджет' : 'Budget'}</label>
              <select id={`${fieldId}-budget`} className={fieldClass} value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="">{language === 'bg' ? 'Всеки бюджет' : 'Any Budget'}</option>
                <option value="0-500">{language === 'bg' ? 'Под 500 €' : 'Under €500'}</option>
                <option value="500-1000">{language === 'bg' ? '500 – 1 000 €' : '€500 – €1,000'}</option>
                <option value="1000-2000">{language === 'bg' ? '1 000 – 2 000 €' : '€1,000 – €2,000'}</option>
                <option value="2000+">{language === 'bg' ? 'Над 2 000 €' : '€2,000+'}</option>
              </select>
            </div>
          </div>

          {/* 5. Submit */}
          <div className="p-1.5 lg:pl-2">
            <button
              type="submit"
              className="btn-primary-modern w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 lg:py-4 lg:px-6 rounded-2xl font-extrabold text-sm shrink-0 cursor-pointer"
            >
              <AnimatedIcon icon={Search} size="sm" animation="hover" />
              <span className="lg:sr-only xl:not-sr-only">{language === 'bg' ? 'Търси' : 'Search'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Trending Quick Search Tags */}
      {showTrendingTags && (
        <div className="flex items-center gap-2 mt-3.5 px-2 flex-wrap text-xs">
          <span className="flex items-center gap-1.5 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
            <AnimatedIcon icon={Sparkles} size="xs" animation="glow" className="text-cyan-600" />
            {language === 'bg' ? 'Популярни:' : 'Trending:'}
          </span>
          {trendingTags.map((tag) => (
            <button
              key={tag.cat}
              type="button"
              onClick={() => {
                setCategory(tag.cat);
                navigate(`/businesses?category=${encodeURIComponent(tag.cat)}`);
              }}
              className="group inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-cyan-50 text-slate-600 hover:text-cyan-800 border border-slate-200/80 hover:border-cyan-300 font-semibold transition-all shadow-xs hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{tag.label}</span>
              <ArrowRight className="w-3 h-3 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
