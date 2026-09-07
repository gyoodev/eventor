import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass, AlertCircle } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { language } = useTranslation();

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 py-16">
      <div className="max-w-md w-full text-center bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-xl shadow-slate-200/40">
        <div className="w-16 h-16 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center mx-auto mb-6 text-cyan-600 shadow-inner">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-teal-500 tracking-tighter mb-2">
          404
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
          {language === 'bg' ? 'Страницата не е намерена' : 'Page Not Found'}
        </h1>

        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          {language === 'bg'
            ? 'Страницата, която търсите, може да е преместена, изтрита или временно недостъпна.'
            : "The page or resource you are looking for might have moved, expired, or doesn't exist."}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20"
          >
            <Home className="w-4 h-4" />
            <span>{language === 'bg' ? 'Начало' : 'Back Home'}</span>
          </Link>
          <Link
            to="/businesses"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition border border-slate-200"
          >
            <Compass className="w-4 h-4" />
            <span>{language === 'bg' ? 'Разгледай каталог' : 'Explore Marketplace'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
