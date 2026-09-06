import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';

interface SearchBarProps {
  initialCategory?: string;
  initialCity?: string;
  initialDate?: string;
  initialBudget?: string;
  onSearch?: (params: { category: string; city: string; date: string; budget: string }) => void;
  compact?: boolean;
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

  return (
    <form
      onSubmit={handleExecuteSearch}
      className={`hero-search-container ${compact ? 'p-2' : 'p-3'}`}
    >
      <div className="row g-2 align-items-center">
        {/* Category Select */}
        <div className="col-lg-3 col-md-6 col-12">
          <div className="px-2 py-1">
            <label className="d-block text-muted small fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
              {language === 'bg' ? 'Какво търсите?' : 'What are you looking for?'}
            </label>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-search text-primary"></i>
              <select
                className="form-select form-select-sm border-0 shadow-none p-0 fw-semibold text-dark"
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
        </div>

        {/* Location Select */}
        <div className="col-lg-3 col-md-6 col-12 border-start-lg">
          <div className="px-2 py-1 border-start-md">
            <label className="d-block text-muted small fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
              {language === 'bg' ? 'Локация' : 'Location'}
            </label>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-geo-alt text-danger"></i>
              <select
                className="form-select form-select-sm border-0 shadow-none p-0 fw-semibold text-dark"
                value={city}
                onChange={(e) => setCity(e.target.value)}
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
          </div>
        </div>

        {/* Date Picker */}
        <div className="col-lg-3 col-md-6 col-12 border-start-lg">
          <div className="px-2 py-1">
            <label className="d-block text-muted small fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
              {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
            </label>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-calendar-event text-secondary"></i>
              <input
                type="date"
                className="form-control form-control-sm border-0 shadow-none p-0 fw-semibold text-dark"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder={language === 'bg' ? 'Избери дата' : 'Pick date'}
              />
            </div>
          </div>
        </div>

        {/* Budget & Search Submit */}
        <div className="col-lg-3 col-md-6 col-12 border-start-lg">
          <div className="d-flex align-items-center justify-content-between gap-2 px-2 py-1">
            <div className="flex-grow-1">
              <label className="d-block text-muted small fw-bold text-uppercase" style={{ fontSize: '0.7rem' }}>
                {language === 'bg' ? 'Ориентировъчен бюджет' : 'Est. Budget'}
              </label>
              <div className="d-flex align-items-center gap-1">
                <i className="bi bi-currency-euro text-success"></i>
                <select
                  className="form-select form-select-sm border-0 shadow-none p-0 fw-semibold text-dark"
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
              className="btn btn-primary rounded-pill px-4 py-2.5 d-flex align-items-center gap-2 shadow-sm text-nowrap"
            >
              <i className="bi bi-search"></i>
              <span className="fw-bold">{language === 'bg' ? 'Търси' : 'Search'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
