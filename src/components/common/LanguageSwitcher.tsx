import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Language } from '../../i18n/types';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'pill' | 'dropdown' | 'light' | 'nav';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'nav',
}) => {
  const { language, setLanguage, toggleLanguage } = useLanguage();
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
      <div
        className={`d-inline-flex align-items-center p-1 rounded-pill bg-light border ${className}`}
        style={{ fontSize: '0.78rem' }}
      >
        <div className="px-1.5 text-muted">
          <i className="bi bi-globe2 text-primary"></i>
        </div>
        {languages.map((l) => {
          const isActive = language === l.code;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`btn btn-sm rounded-pill px-2.5 py-1 border-0 fw-bold d-flex align-items-center gap-1 transition-all ${
                isActive
                  ? 'btn-primary shadow-xs text-white'
                  : 'text-muted hover-dark bg-transparent'
              }`}
              style={{ fontSize: '0.76rem' }}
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
    <div className={`position-relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-sm d-inline-flex align-items-center gap-1.5 rounded-pill px-3 py-1.5 transition-all hover-scale"
        style={{
          background: variant === 'light' ? 'rgba(255, 255, 255, 0.12)' : '#F0F7FA',
          border: variant === 'light' ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid #E1ECF4',
          color: variant === 'light' ? '#FFFFFF' : '#134576',
          fontSize: '0.82rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
        }}
        aria-expanded={isOpen}
        title="Превключи език / Change language (BG / EN)"
      >
        <i
          className="bi bi-globe2"
          style={{
            fontSize: '0.9rem',
            color: variant === 'light' ? '#5CEADB' : '#0D8DB8',
          }}
        ></i>
        <span className="fw-extrabold">{currentLang.text}</span>
        <i
          className={`bi bi-chevron-down ms-0.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          style={{ fontSize: '0.65rem', opacity: 0.7 }}
        ></i>
      </button>

      {isOpen && (
        <div
          className="position-absolute end-0 mt-2 py-1.5 bg-white border border-light rounded-4 shadow-xl z-dropdown"
          style={{ minWidth: 160, zIndex: 1080 }}
        >
          <div className="px-3 py-1.5 text-muted small fw-bold text-uppercase border-bottom mb-1" style={{ fontSize: '0.66rem' }}>
            <i className="bi bi-translate me-1.5 text-primary"></i>
            Език / Language
          </div>

          {languages.map((l) => {
            const isActive = language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                className={`dropdown-item d-flex align-items-center justify-content-between px-3 py-2 small fw-semibold transition-all ${
                  isActive ? 'text-primary bg-light' : 'text-dark hover-primary'
                }`}
                onClick={() => {
                  setLanguage(l.code);
                  setIsOpen(false);
                }}
              >
                <span className="d-flex align-items-center gap-2">
                  <span
                    className={`badge rounded-pill px-2 py-1 fw-bold ${
                      isActive ? 'bg-primary text-white' : 'bg-light text-secondary border'
                    }`}
                    style={{ fontSize: '0.72rem' }}
                  >
                    {l.text}
                  </span>
                  <span className={isActive ? 'fw-bold text-primary' : 'text-dark'}>{l.label}</span>
                </span>
                {isActive && <i className="bi bi-check2-circle text-primary fs-6 fw-bold"></i>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
