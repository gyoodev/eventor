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
import { IconOrb, type OrbTone } from '../ui/AnimatedIcon';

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

const getTone = (slug?: string, name?: string, index = 0): OrbTone => {
  const key = (slug || name || '').toLowerCase();
  if (key.includes('photo')) return 'cyan';
  if (key.includes('video')) return 'indigo';
  if (key.includes('dj') || key.includes('music')) return 'violet';
  if (key.includes('cater')) return 'amber';
  if (key.includes('decor') || key.includes('flower')) return 'rose';
  if (key.includes('venue') || key.includes('hall')) return 'teal';
  if (key.includes('cake') || key.includes('dessert')) return 'rose';
  if (key.includes('host') || key.includes('animat')) return 'violet';
  const tones: OrbTone[] = ['teal', 'cyan', 'indigo', 'emerald'];
  return tones[index % tones.length];
};

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const { language } = useTranslation();
  const IconComponent = getCategoryIcon(category.slug, category.name);
  const tone = getTone(category.slug, category.name);

  return (
    <Link
      to={`/category/${category.slug}`}
      className="group relative block h-72 rounded-[1.75rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-cyan-950/25 hover:-translate-y-1.5 transition-all duration-500 border border-slate-200/80 bg-slate-900"
    >
      {/* Background Image with Zoom */}
      <img
        src={category.image}
        alt={category.name}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] opacity-90 group-hover:opacity-100"
      />

      {/* Multi-Stop Gradient Shadow */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-900/5 group-hover:from-slate-950/95 transition-colors duration-500" />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-cyan-500/20 via-transparent to-indigo-500/15" />

      {/* Animated gradient top line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />

      {/* Top Floating Badge & Action Indicator */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <IconOrb
          icon={IconComponent}
          tone={tone}
          size="md"
          animation="float"
          className="!bg-white/20 !shadow-none ring-1 ring-white/30 backdrop-blur-md group-hover:!bg-none group-hover:!bg-cyan-500"
        />

        <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition-all duration-300 group-hover:bg-white group-hover:text-slate-900 group-hover:rotate-45">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-4 left-4 right-4 text-white">
        <h3 className="text-xl font-extrabold tracking-tight mb-1.5 group-hover:text-cyan-200 transition-colors duration-300">
          {getCategoryDisplayName(category.name, language)}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
          <span className="ep-live-dot !w-1.5 !h-1.5 !bg-cyan-300" />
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
