import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  Compass,
  Search,
  Calendar,
  Calculator,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Mail,
  Phone,
  Layers,
  ShieldCheck,
  Send,
  ChevronRight,
  Camera,
  Music,
  Building2,
  Utensils,
  PartyPopper,
} from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/businesses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/businesses');
    }
  };

  const quickCategories = [
    {
      name: isBg ? 'Локации и зали' : 'Venues & Halls',
      slug: 'venues',
      icon: Building2,
      color: 'hover:border-cyan-400 hover:text-cyan-700',
    },
    {
      name: isBg ? 'Фотографи' : 'Photographers',
      slug: 'photography',
      icon: Camera,
      color: 'hover:border-teal-400 hover:text-teal-700',
    },
    {
      name: isBg ? 'DJ и Музика' : 'DJs & Music',
      slug: 'music-djs',
      icon: Music,
      color: 'hover:border-indigo-400 hover:text-indigo-700',
    },
    {
      name: isBg ? 'Кетъринг' : 'Catering',
      slug: 'catering',
      icon: Utensils,
      color: 'hover:border-amber-400 hover:text-amber-700',
    },
  ];

  return (
    <div className="min-h-[85vh] relative overflow-hidden bg-slate-50/70 py-12 sm:py-16 px-4">
      {/* Ambient background blur glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-cyan-500/10 via-teal-400/10 to-indigo-500/10 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-cyan-400/10 blur-2xl pointer-events-none rounded-full" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-teal-400/10 blur-2xl pointer-events-none rounded-full" />

      <div className="container mx-auto max-w-4xl relative z-10">
        {/* Main 404 Hero Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-12 shadow-xl shadow-slate-200/50 text-center relative overflow-hidden">
          {/* Subtle top geometric line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500" />

          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 text-cyan-800 text-xs font-bold tracking-wide uppercase mb-6">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600 animate-spin-slow" />
            <span>{isBg ? 'Грешка 404 // Страницата липсва' : 'Error 404 // Page Not Found'}</span>
          </div>

          {/* Stylized Giant 404 Display */}
          <div className="relative mb-6">
            <div className="text-7xl sm:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-teal-500 to-indigo-600 select-none">
              404
            </div>
            {/* Center Floating Icon Badge */}
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white shadow-xl shadow-cyan-500/20 -mt-6 sm:-mt-8 border border-slate-700/80">
              <PartyPopper className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-400" />
            </div>
          </div>

          {/* Headings */}
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
            {isBg
              ? 'Това събитие или страница липсва от графика!'
              : 'This celebration or page is not on the schedule!'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto mb-8 leading-relaxed">
            {isBg
              ? 'Страницата, която търсите, може да е била преместена, обновена или да не съществува. Не се притеснявайте — най-добрите събития започват с малко импровизация!'
              : "The link you followed might be outdated, the page moved, or the URL misspelled. Don't worry — the best celebrations start with a little adventure!"}
          </p>

          {/* Integrated Quick Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto mb-10">
            <div className="relative flex items-center shadow-md shadow-slate-200/50 rounded-2xl overflow-hidden border border-slate-200 hover:border-cyan-400 focus-within:border-cyan-500 focus-within:ring-4 focus-within:ring-cyan-500/10 transition-all bg-white">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBg
                    ? 'Търсете фотограф, DJ, ресторант или сватбена зала...'
                    : 'Search photographers, DJs, venues, catering...'
                }
                className="w-full pl-12 pr-28 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent font-medium"
              />
              <button
                type="submit"
                className="absolute right-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 transition-all cursor-pointer shadow-xs"
              >
                {isBg ? 'Търси' : 'Search'}
              </button>
            </div>
          </form>

          {/* Quick Nav Destination Cards (4-Column Bento Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-10 text-left">
            <Link
              to="/"
              className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-cyan-400 hover:shadow-md transition-all group hover:-translate-y-0.5"
            >
              <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Home className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                <span>{isBg ? 'Начална страница' : 'Home Page'}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isBg ? 'Към главния портал на Eventor' : 'Back to main marketplace'}
              </p>
            </Link>

            <Link
              to="/businesses"
              className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-teal-400 hover:shadow-md transition-all group hover:-translate-y-0.5"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Compass className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                <span>{isBg ? 'Всички изпълнители' : 'Browse Vendors'}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isBg ? 'Проверени професионалисти' : 'Verified pros & venues'}
              </p>
            </Link>

            <Link
              to="/tools"
              className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-indigo-400 hover:shadow-md transition-all group hover:-translate-y-0.5"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Calculator className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                <span>{isBg ? 'Бюджет & Инструменти' : 'Planning Tools'}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isBg ? 'Калкулатори и чек-листи' : 'Calculators & checklists'}
              </p>
            </Link>

            <Link
              to="/requests"
              className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-rose-300 hover:shadow-md transition-all group hover:-translate-y-0.5"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Send className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                <span>{isBg ? 'Моите запитвания' : 'My Requests'}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isBg ? 'Получени индивидуални оферти' : 'Review quotes & offers'}
              </p>
            </Link>
          </div>

          {/* Popular Categories Shortcut Chips */}
          <div className="pt-6 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
              {isBg ? 'Популярни категории за търсене:' : 'Popular Category Searches:'}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {quickCategories.map((c) => {
                const Icon = c.icon;
                return (
                  <Link
                    key={c.slug}
                    to={`/category/${c.slug}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-white text-slate-700 text-xs font-semibold border border-slate-200 transition-all shadow-2xs ${c.color}`}
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-500" />
                    <span>{c.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Support Help Banner */}
        <div className="mt-8 bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">
                {isBg ? 'Имате нужда от помощ или открихте грешка?' : 'Need assistance or spotted a bug?'}
              </div>
              <div className="text-xs text-slate-500">
                {isBg
                  ? 'Нашият екип за клиентска поддръжка ще се радва да съдейства.'
                  : 'Our customer care specialists are ready to help with your celebration.'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="mailto:support@eventor.bg"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-600" />
              <span>support@eventor.bg</span>
            </a>
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors"
            >
              <span>{isBg ? 'Често задавани въпроси' : 'FAQ Help'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
