import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { storage } from '../../services/storageService';

/**
 * Admin-editable global announcement bar (Site content → Global blocks).
 * Stays out of the layout when disabled or dismissed.
 */
export const AnnouncementBar: React.FC = () => {
  const { isBg } = useTranslation();
  const [content, setContent] = useState(() => storage.getSiteContent().announcement);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setContent(storage.getSiteContent().announcement);
    });
  }, []);

  if (!content.enabled || dismissed || (!content.textBg && !content.textEn)) return null;

  const text = isBg ? content.textBg : content.textEn || content.textBg;
  const linkLabel = isBg ? content.linkLabelBg : content.linkLabelEn || content.linkLabelBg;
  const isExternal = /^https?:\/\//i.test(content.linkUrl || '');

  const variantClass =
    content.variant === 'light'
      ? 'border-b border-cyan-200/70 bg-gradient-to-r from-cyan-50 via-white to-teal-50 text-cyan-950'
      : content.variant === 'dark'
      ? 'border-b border-white/10 bg-slate-950 text-slate-100'
      : 'border-b border-white/10 bg-gradient-to-r from-slate-950 via-cyan-950 to-slate-900 text-white';

  const linkClass =
    content.variant === 'light'
      ? 'bg-cyan-600 text-white hover:bg-cyan-500'
      : 'bg-white/10 text-cyan-100 ring-1 ring-inset ring-white/20 hover:bg-white/20 hover:text-white';

  return (
    <div
      role="region"
      aria-label={isBg ? 'Съобщение на сайта' : 'Site announcement'}
      className={`relative z-30 ${variantClass}`}
    >
      <div className="container mx-auto flex min-h-9 items-center justify-center gap-2 px-10 py-1.5 sm:gap-3">
        <span className="hidden sm:flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
          <Sparkles className="h-3 w-3" />
        </span>
        <p className="text-center text-[11px] font-semibold leading-tight sm:text-xs">{text}</p>
        {linkLabel && content.linkUrl && (
          <>
            {isExternal ? (
              <a
                href={content.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-colors sm:inline-flex ${linkClass}`}
              >
                <span>{linkLabel}</span>
                <ArrowRight className="h-3 w-3" />
              </a>
            ) : (
              <Link
                to={content.linkUrl}
                className={`hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-colors sm:inline-flex ${linkClass}`}
              >
                <span>{linkLabel}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </>
        )}
      </div>
      {content.dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={isBg ? 'Затвори съобщението' : 'Dismiss announcement'}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-current opacity-60 transition hover:bg-black/10 hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
