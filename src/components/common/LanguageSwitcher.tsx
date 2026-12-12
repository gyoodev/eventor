import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Language } from '../../i18n/types';
import { Check, ChevronDown, Globe2 } from 'lucide-react';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'nav' | 'light' | 'pill';
}

const Flag: React.FC<{ code: Language; className?: string }> = ({ code, className = '' }) => {
  if (code === 'bg') {
    return (
      <svg
        viewBox="0 0 24 16"
        className={`h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(15,23,42,0.08)] ${className}`}
        aria-hidden="true"
      >
        <rect width="24" height="16" fill="#F8FAFC" />
        <rect width="24" height="5.34" fill="#F8FAFC" />
        <rect y="5.34" width="24" height="5.33" fill="#00966E" />
        <rect y="10.67" width="24" height="5.33" fill="#D62612" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 16"
      className={`h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(15,23,42,0.08)] ${className}`}
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#F8FAFC" strokeWidth="3.4" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.7" />
      <path d="M12 0V16M0 8H24" stroke="#F8FAFC" strokeWidth="5.2" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
};

const LANGUAGES: { code: Language; native: string; short: string; region: string }[] = [
  { code: 'bg', native: 'Български', short: 'BG', region: 'Bulgaria' },
  { code: 'en', native: 'English', short: 'EN', region: 'United Kingdom' },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'nav',
}) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const current = LANGUAGES.find((item) => item.code === language) || LANGUAGES[0];

  /* ── Segmented control (mobile drawer / profile menu) ─────────────────── */
  if (variant === 'pill') {
    return (
      <div
        className={`inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/80 p-1 ${className}`}
        role="group"
        aria-label="Език / Language"
      >
        <span className="ml-1 mr-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-cyan-600 shadow-sm">
          <Globe2 className="h-3 w-3" />
        </span>
        {LANGUAGES.map((item) => {
          const isActive = language === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLanguage(item.code)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/90'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'
              }`}
            >
              <Flag code={item.code} />
              <span>{item.native}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const isLight = variant === 'light';

  /* ── Compact modern selector (header / footer) ─────────────────────────── */
  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Език: ${current.native}. Промени езика`}
        title="Промени езика / Change language"
        className={`group inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-1.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 ${
          isLight
            ? 'border-white/15 bg-white/10 text-white hover:border-cyan-300/50 hover:bg-white/15'
            : 'border-slate-200/90 bg-white/95 text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-md'
        }`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-teal-400 text-white shadow-sm transition-transform duration-200 group-hover:rotate-12">
          <Globe2 className="h-3.5 w-3.5" />
        </span>
        <Flag code={current.code} className="hidden sm:block" />
        <span className="text-[11px] font-black tracking-[0.14em]">{current.short}</span>
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
            isLight ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-1.5 shadow-2xl shadow-slate-900/10 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between px-2.5 pb-2 pt-1.5">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
              Език / Language
            </span>
            <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-black text-cyan-700">
              {current.short}
            </span>
          </div>

          <div className="space-y-0.5">
            {LANGUAGES.map((item) => {
              const isActive = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  onClick={() => {
                    setLanguage(item.code);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-50/80 ring-1 ring-cyan-200/70'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex h-8 w-11 items-center justify-center rounded-xl bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.06)]">
                    <Flag code={item.code} className="h-5 w-7" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-xs font-bold ${isActive ? 'text-cyan-900' : 'text-slate-800'}`}>
                      {item.native}
                    </span>
                    <span className="block text-[10px] font-medium text-slate-400">
                      {item.region}
                    </span>
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full transition-all ${
                      isActive
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-slate-100 text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
