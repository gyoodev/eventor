import React from 'react';
import { Link } from 'react-router-dom';

interface EventorLogoProps {
  variant?: 'full' | 'icon' | 'wordmark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  clickable?: boolean;
  className?: string;
  /** Editable brand parts (admin → Site content). */
  brandPrimary?: string;
  brandAccent?: string;
  tagline?: string;
}

export const EventorLogo: React.FC<EventorLogoProps> = ({
  variant = 'full',
  size = 'md',
  theme = 'light',
  showTagline = false,
  clickable = false,
  className = '',
  brandPrimary = 'Event',
  brandAccent = 'or',
  tagline = 'Next-Gen Event Ecosystem',
}) => {
  // Dimension scale
  const sizeMap = {
    sm: { icon: 32, text: 'text-lg', subtext: 'text-[8.5px]', gap: 'gap-2' },
    md: { icon: 40, text: 'text-2xl', subtext: 'text-[9.5px]', gap: 'gap-2.5' },
    lg: { icon: 48, text: 'text-3xl', subtext: 'text-xs', gap: 'gap-3' },
    xl: { icon: 60, text: 'text-4xl', subtext: 'text-sm', gap: 'gap-3.5' },
  };

  const currentSize = sizeMap[size];

  // Colors based on theme. This app is intentionally light-only, so we never
  // rely on Tailwind's `dark:` media variant here: on a device set to dark mode
  // it turned the wordmark white on the white navbar (invisible logo text).
  const isDarkTheme = theme === 'dark';
  const textColor = isDarkTheme ? 'text-white' : 'text-slate-900';
  const subtextColor = isDarkTheme ? 'text-cyan-200/75' : 'text-slate-500';

  // Vector Icon Component: Futuristic Origami Faceted 'E' with Quantum Celebration Star
  const LogoIcon = (
    <div
      className="relative flex items-center justify-center shrink-0 ep-icon-float group-hover:[animation:none] group-hover:scale-105 transition-all duration-300"
      style={{ width: currentSize.icon, height: currentSize.icon }}
    >
      {/* Outer ambient cyber glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 blur-md opacity-35 group-hover:opacity-75 transition-opacity" />

      {/* Main SVG Symbol: Futuristic Holographic Faceted 'E' with Quantum Star */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 drop-shadow-md"
      >
        <defs>
          <linearGradient id="cyberBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#040817" />
            <stop offset="50%" stopColor="#081026" />
            <stop offset="100%" stopColor="#0E1A38" />
          </linearGradient>

          <linearGradient id="cyberNeonCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>

          <linearGradient id="cyberNeonViolet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>

          <linearGradient id="cyberFacetLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id="cyberQuantumStar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor="#67E8F9" />
            <stop offset="100%" stopColor="#00F0FF" />
          </linearGradient>

          <filter id="cyberNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00F0FF" floodOpacity="0.35" />
          </filter>

          <filter id="cyberStarBloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Cyber Badge Base */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          fill="url(#cyberBadgeBg)"
          stroke="#1E293B"
          strokeWidth="1.5"
          filter="url(#cyberNeonGlow)"
        />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="17"
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="1"
        />

        {/* Outer Neon Rim Trace */}
        <path
          d="M21 13H43L49 23L42 32L50 41L44 51H21L14 41L21 32L14 23L21 13Z"
          stroke="url(#cyberNeonCyan)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          opacity="0.3"
          fill="none"
        />

        {/* Holographic Futuristic Faceted 'E' Body */}
        {/* Top Angular Arm */}
        <path d="M20 16L42 16L46 24L26 24L20 16Z" fill="url(#cyberNeonCyan)" />
        <path d="M20 16L26 24L32 16Z" fill="url(#cyberFacetLight)" opacity="0.4" />

        {/* Spine / Backbone Facet */}
        <path d="M20 16L26 24L23 40L17 48L17 22L20 16Z" fill="url(#cyberNeonViolet)" opacity="0.85" />

        {/* Bottom Angular Arm */}
        <path d="M17 48L23 40L47 40L43 48L17 48Z" fill="url(#cyberNeonCyan)" />
        <path d="M35 40L47 40L43 48Z" fill="url(#cyberNeonViolet)" opacity="0.7" />

        {/* Central Projecting Laser Arm */}
        <path d="M24 29L38 29L43 32L38 35L24 35L21 32L24 29Z" fill="url(#cyberNeonCyan)" />

        {/* Connecting Dynamic Prisms */}
        <polygon points="26,24 38,29 24,29 23,32" fill="url(#cyberFacetLight)" opacity="0.3" />
        <polygon points="24,35 38,35 23,40" fill="url(#cyberNeonViolet)" opacity="0.5" />

        {/* Core Radiant Quantum Celebration Star */}
        <g filter="url(#cyberStarBloom)">
          {/* 8-Point Quantum Sparkle */}
          <path d="M32 24L34 29.5L40 32L34 34.5L32 40L30 34.5L24 32L30 29.5Z" fill="url(#cyberQuantumStar)" />
          {/* Secondary diagonal micro-burst */}
          <path d="M32 27L33.5 30.5L37 32L33.5 33.5L32 37L30.5 33.5L27 32L30.5 30.5Z" fill="#FFFFFF" opacity="0.9" />
          <circle cx="32" cy="32" r="1.5" fill="#FFFFFF" />
        </g>

        {/* Cyber Neon Particle Sparks */}
        <circle cx="49" cy="18" r="1.2" fill="#00F0FF" opacity="0.9" />
        <circle cx="15" cy="44" r="1.2" fill="#A855F7" opacity="0.8" />
      </svg>
    </div>
  );

  // Wordmark Component: Futuristic typography with gradient and luminous cyber pulse.
  // The accent keeps a solid cyan fallback and only becomes transparent when
  // background-clip:text is actually supported, so it can never disappear.
  const Wordmark = (
    <div className="flex flex-col leading-none">
      <span
        className={`font-black ${currentSize.text} tracking-tight ${textColor} font-sans flex items-center`}
        aria-label={`${brandPrimary}${brandAccent}`}
      >
        <span>{brandPrimary}</span>
        <span
          className="bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 bg-clip-text text-cyan-600 supports-[background-clip:text]:text-transparent"
          style={{ WebkitBackgroundClip: 'text', backgroundClip: 'text' }}
        >
          {brandAccent}
        </span>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 ml-1 shadow-[0_0_8px_#00F0FF] animate-pulse"></span>
      </span>
      {showTagline && (
        <span
          className={`font-black tracking-[0.2em] uppercase ${currentSize.subtext} ${subtextColor} mt-1`}
        >
          {tagline}
        </span>
      )}
    </div>
  );

  const content = (
    <div className={`inline-flex items-center ${currentSize.gap} select-none ${className}`}>
      {variant !== 'wordmark' && LogoIcon}
      {variant !== 'icon' && Wordmark}
    </div>
  );

  if (clickable) {
    return (
      <Link to="/" className="inline-flex group text-decoration-none">
        {content}
      </Link>
    );
  }

  return content;
};
