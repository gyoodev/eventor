import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Language } from '../../i18n/types';
import { Globe, ChevronDown, CheckCircle2 } from 'lucide-react';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'pill' | 'dropdown' | 'light' | 'nav';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'nav',
}) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages: { code: Language; label: string; text: 'BG' | 'EN' }[] = [
    { code: 'bg', label: 'Български', text: 'BG' },
    { code: 'en', label: 'English', text: 'EN' },
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  // Segmented Pill Variant (e.g. for mobile drawer or footer)
  if (variant === 'pill') {
    return (
      <div className={`inline-flex items-center p-1 rounded-full bg-slate-800/80 border border-slate-700/80 ${className}`}>
        <div className="px-2 text-slate-400">
          <Globe className="w-4 h-4 text-cyan-400" />
        </div>
        {languages.map((l) => {
          const isActive = language === l.code;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>{l.text}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // Header Nav Variant: Icon + BG or EN text with interactive menu
  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
          variant === 'light'
            ? 'bg-white/10 hover:bg-white/20 border border-white/25 text-white'
            : 'bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-800'
        }`}
        aria-expanded={isOpen}
        title="Превключи език / Change language (BG / EN)"
      >
        <Globe className={`w-4 h-4 ${variant === 'light' ? 'text-cyan-300' : 'text-cyan-600'}`} />
        <span className="font-extrabold text-xs tracking-wider">{currentLang.text}</span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 py-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 min-w-44 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-1 text-slate-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100 mb-1 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-cyan-600" />
            <span>Език / Language</span>
          </div>

          {languages.map((l) => {
            const isActive = language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
                onClick={() => {
                  setLanguage(l.code);
                  setIsOpen(false);
                }}
              >
                <span className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${isActive ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {l.text}
                  </span>
                  <span>{l.label}</span>
                </span>
                {isActive && <CheckCircle2 className="w-4 h-4 text-cyan-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
