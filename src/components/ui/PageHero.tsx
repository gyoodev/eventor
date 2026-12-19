import React from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { AnimatedIcon, IconOrb, type IconAnimation, type IconSize, type OrbTone } from './AnimatedIcon';

export interface HeroBreadcrumb {
  label: string;
  to?: string;
}

export interface PageHeroProps {
  eyebrow?: string;
  eyebrowIcon?: LucideIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: LucideIcon;
  tone?: OrbTone;
  iconAnimation?: IconAnimation;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  /** Optional floating visual/card rendered on the right side on desktop. */
  aside?: React.ReactNode;
  breadcrumbs?: HeroBreadcrumb[];
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  image?: string;
  align?: 'left' | 'center';
  className?: string;
}

const PAD_BY_SIZE = {
  sm: 'py-8 sm:py-10',
  md: 'py-10 sm:py-14',
  lg: 'py-12 sm:py-16 lg:py-20',
};

/**
 * Unified hero header for interior pages. Brings the same flowing mesh,
 * animated icon orb and gradient typography to every screen of the app.
 */
export const PageHero: React.FC<PageHeroProps> = ({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  icon,
  tone = 'teal',
  iconAnimation = 'float',
  actions,
  children,
  aside,
  breadcrumbs,
  variant = 'light',
  size = 'md',
  image,
  align = 'left',
  className = '',
}) => {
  const isDark = variant === 'dark';
  const isCenter = align === 'center';
  const EyebrowIcon = eyebrowIcon;

  return (
    <section
      className={`relative overflow-hidden ${
        isDark
          ? 'bg-gradient-to-br from-slate-950 via-[#0A192F] to-cyan-950 text-white'
          : 'bg-gradient-to-b from-white via-cyan-50/50 to-slate-50 text-slate-900'
      } ${className}`}
    >
      {image && (
        <>
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/40" />
        </>
      )}

      {/* Ambient decorations */}
      <div className={`ep-hero-grid ${isDark || image ? 'ep-hero-grid-dark' : ''}`} aria-hidden="true" />
      <div
        className={`ep-aurora ep-aurora-slow top-[-8rem] right-[-6rem] w-[26rem] h-[26rem] ${
          isDark || image ? 'bg-cyan-500/20' : 'bg-cyan-400/25'
        }`}
        aria-hidden="true"
      />
      <div
        className={`ep-aurora bottom-[-12rem] left-[-8rem] w-[24rem] h-[24rem] ${
          isDark || image ? 'bg-indigo-500/20' : 'bg-teal-300/25'
        }`}
        style={{ animationDelay: '-7s' }}
        aria-hidden="true"
      />
      {!isDark && !image && <div className="ep-mesh absolute inset-0 opacity-70 pointer-events-none" aria-hidden="true" />}

      <div className={`relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${PAD_BY_SIZE[size]}`}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className={`flex flex-wrap items-center gap-1.5 mb-5 text-[11px] font-bold ${
              isDark || image ? 'text-slate-300' : 'text-slate-500'
            } ${isCenter ? 'justify-center' : ''}`}
          >
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {idx > 0 && (
                  <ChevronRight
                    className={`w-3.5 h-3.5 ${isDark || image ? 'text-slate-500' : 'text-slate-300'}`}
                  />
                )}
                {crumb.to ? (
                  <Link
                    to={crumb.to}
                    className={`ep-link-flow transition-colors ${
                      isDark || image ? 'hover:text-cyan-300' : 'hover:text-cyan-700'
                    }`}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={isDark || image ? 'text-cyan-300' : 'text-cyan-700'}>{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div
          className={`flex flex-col gap-8 ${
            aside ? 'lg:flex-row lg:items-center lg:justify-between' : ''
          } ${isCenter ? 'items-center text-center' : ''}`}
        >
          <div className={`${aside ? 'lg:max-w-3xl' : 'max-w-4xl'} ${isCenter ? 'mx-auto flex flex-col items-center' : ''}`}>
            {(icon || eyebrow) && (
              <div className={`flex items-center gap-3 mb-4 flex-wrap ${isCenter ? 'justify-center' : ''}`}>
                {icon && (
                  <IconOrb
                    icon={icon}
                    tone={tone}
                    size="lg"
                    animation={iconAnimation}
                    pulse
                    className={isDark || image ? 'ring-1 ring-white/15' : ''}
                  />
                )}
                {eyebrow && (
                  <span
                    className={`ep-chip ${
                      isDark || image
                        ? '!bg-white/10 !border-white/15 text-cyan-200'
                        : 'text-cyan-800'
                    }`}
                  >
                    {EyebrowIcon && (
                      <AnimatedIcon
                        icon={EyebrowIcon}
                        size="xs"
                        animation="glow"
                        className={isDark || image ? 'text-cyan-300' : 'text-cyan-600'}
                      />
                    )}
                    {eyebrow}
                  </span>
                )}
              </div>
            )}

            <h1
              className={`font-black tracking-tight leading-[1.1] ${
                isDark || image ? 'text-white' : 'text-slate-900'
              } ${size === 'lg' ? 'text-3xl sm:text-4xl lg:text-5xl' : size === 'sm' ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl'}`}
            >
              {title}
            </h1>

            {description && (
              <p
                className={`mt-3 text-sm sm:text-base leading-relaxed ${
                  isDark || image ? 'text-slate-300' : 'text-slate-600'
                } ${isCenter ? 'max-w-2xl mx-auto' : 'max-w-2xl'}`}
              >
                {description}
              </p>
            )}

            {actions && (
              <div className={`mt-6 flex flex-wrap items-center gap-3 ${isCenter ? 'justify-center' : ''}`}>
                {actions}
              </div>
            )}

            {children}
          </div>

          {aside && <div className="shrink-0 w-full lg:w-auto">{aside}</div>}
        </div>
      </div>

      {/* Flowing bottom hairline */}
      <div className="absolute bottom-0 inset-x-0 ep-flow-line opacity-80" aria-hidden="true" />
    </section>
  );
};

export interface SectionHeadingProps {
  eyebrow?: string;
  icon?: LucideIcon;
  tone?: OrbTone;
  iconSize?: IconSize;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

/** Consistent section header with animated icon orb + eyebrow chip. */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  icon,
  tone = 'teal',
  iconSize = 'md',
  title,
  description,
  action,
  align = 'left',
  className = '',
}) => {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col gap-4 ${
        centered ? 'items-center text-center max-w-2xl mx-auto' : 'sm:flex-row sm:items-end sm:justify-between'
      } ${className}`}
    >
      <div className={centered ? 'flex flex-col items-center' : ''}>
        {(eyebrow || icon) && (
          <div className="flex items-center gap-2.5 mb-2.5">
            {icon && <IconOrb icon={icon} tone={tone} size={iconSize} animation="float" />}
            {eyebrow && (
              <span className="ep-chip text-cyan-800">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                {eyebrow}
              </span>
            )}
          </div>
        )}
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
          {title}
        </h2>
        {description && (
          <p className={`text-slate-500 text-sm mt-2 leading-relaxed ${centered ? 'max-w-xl' : 'max-w-2xl'}`}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
