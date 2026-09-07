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
    sm: { icon: 30, text: 'text-lg', subtext: 'text-[9px]', gap: 'gap-2' },
    md: { icon: 38, text: 'text-2xl', subtext: 'text-[10px]', gap: 'gap-2.5' },
    lg: { icon: 46, text: 'text-3xl', subtext: 'text-xs', gap: 'gap-3' },
    xl: { icon: 58, text: 'text-4xl', subtext: 'text-sm', gap: 'gap-3.5' },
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
      className="relative flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300"
      style={{ width: currentSize.icon, height: currentSize.icon }}
    >
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 blur-sm opacity-40 group-hover:opacity-70 transition-opacity"></div>

      {/* Main SVG Symbol: Intertwining ribbon 'E' with celebration spark */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 drop-shadow-md"
      >
        <defs>
          <linearGradient id="eventorGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D8DB8" />
            <stop offset="50%" stopColor="#25B4C7" />
            <stop offset="100%" stopColor="#5CEADB" />
          </linearGradient>

          <linearGradient id="eventorGradAccent" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#0D8DB8" />
          </linearGradient>

          <linearGradient id="eventorSparkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <filter id="shadowGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0D8DB8" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Rounded badge backdrop */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="13"
          className={theme === 'dark' ? 'fill-slate-900/90 stroke-white/10' : 'fill-slate-900 stroke-slate-800'}
          strokeWidth="1.5"
        />

        {/* Stylized Modern 'E' Ribbon */}
        {/* Top Arm of E */}
        <path
          d="M13 14C13 12.8954 13.8954 12 15 12H31C32.6569 12 34 13.3431 34 15C34 16.6569 32.6569 18 31 18H18V19H29C30.6569 19 32 20.3431 32 22C32 23.6569 30.6569 25 29 25H18V29H32C33.6569 29 35 30.3431 35 32C35 33.6569 33.6569 35 32 35H15C13.8954 35 13 34.1046 13 33V14Z"
          fill="url(#eventorGradPrimary)"
        />

        {/* Diagonal Dynamic Connective Swash (Celebration Ribbon flow) */}
        <path
          d="M14 20L25 31C26.5 32.5 28.5 33 30.5 32.5L34 31.5C32.5 30.5 31.5 28.5 31.5 27L22 17.5C20.5 16 18.5 15.5 16.5 16L14 17V20Z"
          fill="url(#eventorGradAccent)"
          opacity="0.85"
        />

        {/* Dynamic Celebration Starburst Spark */}
        <path
          d="M35 11C35 13.5 37 15 39.5 15C37 15 35 16.5 35 19C35 16.5 33 15 30.5 15C33 15 35 13.5 35 11Z"
          fill="url(#eventorSparkGrad)"
          filter="url(#shadowGlow)"
        />
        <circle cx="35" cy="15" r="1.2" fill="#FFFFFF" />

        {/* Secondary micro sparkle */}
        <path
          d="M16 27C16 28 17 28.8 18 28.8C17 28.8 16 29.6 16 30.6C16 29.6 15 28.8 14 28.8C15 28.8 16 28 16 27Z"
          fill="#5CEADB"
          opacity="0.9"
        />
      </svg>
    </div>
  );

  // Wordmark Component
  const Wordmark = (
    <div className="flex flex-col leading-none">
      <span className={`font-black ${currentSize.text} tracking-tight ${textColor} font-sans flex items-center`}>
        Event
        <span className="bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
          or
        </span>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 ml-0.5 animate-pulse"></span>
      </span>
      {showTagline && (
        <span
          className={`font-semibold tracking-wider uppercase ${currentSize.subtext} ${subtextColor} mt-0.5`}
        >
          Smart Events Marketplace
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
