import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Video,
  Music,
  Utensils,
  Flower2,
  Building2,
  Cake,
  Sparkles,
  Car,
  Mic,
  Lightbulb,
  Scissors,
  ArrowUpRight,
} from 'lucide-react';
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

const getCategoryIcon = (slug?: string, name?: string) => {
  const key = (slug || name || '').toLowerCase();
  if (key.includes('photo')) return Camera;
  if (key.includes('video')) return Video;
  if (key.includes('dj') || key.includes('music')) return Music;
  if (key.includes('cater')) return Utensils;
  if (key.includes('decor') || key.includes('flower')) return Flower2;
  if (key.includes('venue') || key.includes('hall')) return Building2;
  if (key.includes('cake') || key.includes('dessert')) return Cake;
  if (key.includes('hair') || key.includes('makeup')) return Scissors;
  if (key.includes('host') || key.includes('animat')) return Mic;
  if (key.includes('light')) return Lightbulb;
  if (key.includes('transp') || key.includes('car')) return Car;
  return Sparkles;
};

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const { language } = useTranslation();
  const IconComponent = getCategoryIcon(category.slug, category.name);

  return (
    <Link
      to={`/category/${category.slug}`}
      className="group relative block h-72 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-cyan-900/10 transition-all duration-300 border border-slate-200/80 bg-slate-900"
    >
      {/* Background Image with Zoom */}
      <img
        src={category.image}
        alt={category.name}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out opacity-90 group-hover:opacity-100"
      />

      {/* Multi-Stop Gradient Shadow */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-slate-900/10 group-hover:from-slate-950/90 transition-colors" />

      {/* Top Floating Badge & Action Indicator */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-sm group-hover:bg-cyan-500 group-hover:border-cyan-400 transition-colors duration-300">
          <IconComponent className="w-5 h-5 text-white" />
        </div>

        <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white/80 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-4 left-4 right-4 text-white">
        <h3 className="text-xl font-extrabold tracking-tight mb-1 group-hover:text-cyan-300 transition-colors">
          {getCategoryDisplayName(category.name, language)}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
          <span>
            {category.itemCount
              ? language === 'bg'
                ? `${category.itemCount}+ проверени изпълнители`
                : `${category.itemCount}+ verified pros`
              : language === 'bg'
              ? 'Разгледай специалисти'
              : 'Explore professionals'}
          </span>
        </div>
      </div>
    </Link>
  );
};
