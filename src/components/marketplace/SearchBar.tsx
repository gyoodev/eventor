import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Coins, ArrowRight, Sparkles } from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../common/CitySelect';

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

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Main Command-Bar Search Container */}
      <form
        onSubmit={handleExecuteSearch}
        className={`bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl sm:rounded-full p-2.5 sm:p-2 shadow-xl shadow-slate-200/50 hover:border-slate-300 transition-all ${
          compact ? 'py-1.5' : ''
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-center divide-y sm:divide-y-0 lg:divide-x divide-slate-100 gap-1 sm:gap-0">
          {/* 1. Category Selector (4 cols on lg) */}
          <div className="lg:col-span-3.5 px-4 py-2 sm:py-1">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
              {language === 'bg' ? 'Какво търсите?' : 'What are you looking for?'}
            </label>
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-600 shrink-0" />
              <select
                className="w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 focus:outline-none focus:ring-0 cursor-pointer"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">{language === 'bg' ? 'Всички категории' : 'All Categories'}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {getCategoryDisplayName(c.name, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. City Selector (3 cols on lg) */}
          <div className="lg:col-span-3 px-4 py-2 sm:py-1">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
              {language === 'bg' ? 'Град / Локация' : 'Location'}
            </label>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <CitySelect
                className="w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 focus:outline-none focus:ring-0 cursor-pointer"
                value={city}
                onChange={(val) => setCity(val)}
                language={language}
                includeAllOption={true}
                allOptionLabel={language === 'bg' ? 'Цяла България' : 'All Bulgaria'}
              />
            </div>
          </div>

          {/* 3. Event Date (2.5 cols on lg) */}
          <div className="lg:col-span-2.5 px-4 py-2 sm:py-1">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
              {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <input
                type="date"
                className="w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 focus:outline-none focus:ring-0 cursor-pointer"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {/* 4. Budget & Search Submit (3 cols on lg) */}
          <div className="lg:col-span-3 px-3 py-2 sm:py-1 flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0 pr-1">
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5 truncate">
                {language === 'bg' ? 'Ориентировъчен бюджет' : 'Budget'}
              </label>
              <div className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-600 shrink-0" />
                <select
                  className="w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 focus:outline-none focus:ring-0 cursor-pointer truncate"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                >
                  <option value="">{language === 'bg' ? 'Всеки бюджет' : 'Any Budget'}</option>
                  <option value="0-500">{language === 'bg' ? 'Под 500 €' : 'Under €500'}</option>
                  <option value="500-1000">{language === 'bg' ? '500 – 1 000 €' : '€500 – €1,000'}</option>
                  <option value="1000-2000">{language === 'bg' ? '1 000 – 2 000 €' : '€1,000 – €2,000'}</option>
                  <option value="2000+">{language === 'bg' ? 'Над 2 000 €' : '€2,000+'}</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition-all shadow-md shadow-cyan-600/30 shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'bg' ? 'Търси' : 'Search'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Trending Quick Search Tags */}
      {showTrendingTags && (
        <div className="flex items-center gap-2 mt-3 px-2 flex-wrap text-xs">
          <span className="flex items-center gap-1 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3 text-cyan-600" />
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
              className="px-3 py-1 rounded-full bg-white/70 hover:bg-white text-slate-600 hover:text-cyan-700 border border-slate-200/80 font-medium transition-all shadow-xs"
            >
              {tag.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
