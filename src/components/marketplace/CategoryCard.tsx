import React from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

interface CategoryCardProps {
  category: Category;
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

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const { language } = useTranslation();

  return (
    <Link
      to={`/category/${category.slug}`}
      className="category-card text-decoration-none d-block shadow-sm"
    >
      <img src={category.image} alt={category.name} loading="lazy" />
      <div className="category-overlay">
        <div className="d-flex align-items-center gap-2 mb-1">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center bg-white text-primary"
            style={{ width: 32, height: 32 }}
          >
            <i className={`bi ${category.icon} fs-6`}></i>
          </div>
          <span className="fw-bold fs-5 text-white">
            {getCategoryDisplayName(category.name, language)}
          </span>
        </div>
        <span className="small text-white-75">
          {category.itemCount
            ? language === 'bg'
              ? `${category.itemCount}+ професионалисти`
              : `${category.itemCount}+ professionals`
            : language === 'bg'
            ? 'Разгледай изпълнители'
            : 'Explore vendors'}
        </span>
      </div>
    </Link>
  );
};
