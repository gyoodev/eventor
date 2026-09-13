import React from 'react';
import { Link } from 'react-router-dom';

interface EventorLogoProps {
  variant?: 'full' | 'icon' | 'wordmark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  clickable?: boolean;
  className?: string;
}

export const EventorLogo: React.FC<EventorLogoProps> = ({
  variant = 'full',
  size = 'md',
  theme = 'auto',
  showTagline = false,
  clickable = false,
  className = '',
}) => {
  // Dimension scale
  const sizeMap = {
    sm: { icon: 32, text: 'text-lg', subtext: 'text-[9px]', gap: 'gap-2' },
    md: { icon: 40, text: 'text-2xl', subtext: 'text-[10px]', gap: 'gap-2.5' },
    lg: { icon: 48, text: 'text-3xl', subtext: 'text-xs', gap: 'gap-3' },
    xl: { icon: 60, text: 'text-4xl', subtext: 'text-sm', gap: 'gap-3.5' },
  };

  const currentSize = sizeMap[size];

  // Colors based on theme
  const textColor =
    theme === 'dark'
      ? 'text-white'
      : theme === 'light'
      ? 'text-slate-900'
      : 'text-slate-900 dark:text-white';

  const subtextColor =
    theme === 'dark'
      ? 'text-slate-400'
      : theme === 'light'
      ? 'text-slate-500'
      : 'text-slate-500 dark:text-slate-400';

  // Vector Icon Component
  const LogoIcon = (
    <div
      className="relative flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-300"
      style={{ width: currentSize.icon, height: currentSize.icon }}
    >
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 blur-sm opacity-35 group-hover:opacity-60 transition-opacity"></div>

      {/* Main SVG Symbol: Dimensional Ribbon 'E' with celebration starburst */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 drop-shadow-md"
      >
        <defs>
          {/* Badge Container Gradient */}
          <linearGradient id="logoBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* Top Flowing Arc (Cyan to Teal) */}
          <linearGradient id="logoTopRibbon" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="35%" stopColor="#06B6D4" />
            <stop offset="70%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>

          {/* Bottom Flowing Sweep (Electric Indigo to Cyan) */}
          <linearGradient id="logoBottomRibbon" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="45%" stopColor="#3B82F6" />
            <stop offset="85%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          {/* Depth Shadow */}
          <linearGradient id="logoRibbonDepth" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#4338CA" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.2" />
          </linearGradient>

          {/* Celebration Sparkle Star Gradient */}
          <linearGradient id="logoStarGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#06B6D4" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Squircle Badge Container */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          fill="url(#logoBadgeBg)"
          stroke="#334155"
          strokeWidth="1.5"
          filter="url(#logoShadow)"
        />

        {/* Subtle Ambient Inner Highlight Ring */}
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="17"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {/* Stylized Dimensional Ribbon 'E' */}
        {/* Bottom Sweep */}
        <path
          d="M19 46C19 46 22 47.5 28 47.5C36 47.5 44 43.5 44 36C44 31 39.5 28 33 28C27 28 21.5 30 19 32.5V46Z"
          fill="url(#logoBottomRibbon)"
        />

        {/* Depth Fold */}
        <path
          d="M21 29.5C24.5 28 29.5 27 34 27.5C30 29.5 25 31.5 20 34.5L21 29.5Z"
          fill="url(#logoRibbonDepth)"
          opacity="0.6"
        />

        {/* Top Flowing Ribbon */}
        <path
          d="M43 17.5C40 16 34.5 15 28 15C20.5 15 17 19.5 17 25.5C17 31.5 21 34.5 28 34.5C33.5 34.5 39 32.5 42 30L39.5 25C37 27 33 28.5 28.5 28.5C24 28.5 23 26 23 24C23 21 25.5 19.8 29 19.8C33.5 19.8 38 21 40 22.5L43 17.5Z"
          fill="url(#logoTopRibbon)"
        />

        {/* Overlapping Ribbon Loop Accent */}
        <path
          d="M20 28C22 25 26.5 22.5 32 23C36 23.4 39.5 25 41 27C38.5 28.5 34 29.8 29 29.8C24.5 29.8 22 29 20 28Z"
          fill="url(#logoTopRibbon)"
          opacity="0.9"
        />

        {/* 4-Point Celebration Sparkle Star (Top-Right) */}
        <path
          d="M48 11C48 14.5 50.5 17 54 17C50.5 17 48 19.5 48 23C48 19.5 45.5 17 42 17C45.5 17 48 14.5 48 11Z"
          fill="url(#logoStarGlow)"
        />
        <circle cx="48" cy="17" r="1.5" fill="#FFFFFF" />

        {/* Micro Sparkle Accent */}
        <circle cx="18" cy="20" r="1" fill="#38BDF8" opacity="0.8" />
      </svg>
    </div>
  );

  // Wordmark Component
  const Wordmark = (
    <div className="flex flex-col leading-none">
      <span className={`font-black ${currentSize.text} tracking-tight ${textColor} font-sans flex items-center`}>
        Event
        <span className="bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
          or
        </span>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 ml-0.5 shadow-sm shadow-cyan-400/50 animate-pulse"></span>
      </span>
      {showTagline && (
        <span
          className={`font-bold tracking-widest uppercase ${currentSize.subtext} ${subtextColor} mt-1`}
        >
          Event Services Marketplace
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
