import React from 'react';
import type { LucideIcon } from 'lucide-react';

/**
 * Eventor 2026 motion primitives.
 *
 * `AnimatedIcon` animates a single Lucide glyph, while `IconOrb` wraps it in a
 * gradient tile with an ambient halo. Both are CSS-only so they stay cheap on
 * low-end devices and are automatically frozen by `prefers-reduced-motion`.
 */

export type IconAnimation =
  | 'float'
  | 'wiggle'
  | 'bounce'
  | 'glow'
  | 'pop'
  | 'spin'
  | 'hover'
  | 'none';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const ANIMATION_CLASS: Record<IconAnimation, string> = {
  float: 'ep-icon-float',
  wiggle: 'ep-icon-wiggle',
  bounce: 'ep-icon-bounce',
  glow: 'ep-icon-glow',
  pop: 'ep-icon-pop',
  spin: 'ep-icon-spin-slow',
  hover: 'ep-icon-hover',
  none: '',
};

const GLYPH_SIZE: Record<IconSize, string> = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8',
};

export interface AnimatedIconProps extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> {
  icon: LucideIcon;
  animation?: IconAnimation;
  size?: IconSize;
  strokeWidth?: number;
}

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  icon: Icon,
  animation = 'none',
  size = 'md',
  strokeWidth = 2,
  className = '',
  ...rest
}) => (
  <Icon
    className={`${GLYPH_SIZE[size]} ${ANIMATION_CLASS[animation]} ${className}`.trim()}
    strokeWidth={strokeWidth}
    aria-hidden="true"
    {...rest}
  />
);

export type OrbTone =
  | 'cyan'
  | 'teal'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'indigo'
  | 'slate'
  | 'dark';

interface OrbPalette {
  from: string;
  to: string;
  shadow: string;
}

const ORB_TONES: Record<OrbTone, OrbPalette> = {
  cyan: { from: '#0EA5E9', to: '#06B6D4', shadow: 'rgba(14, 165, 233, 0.55)' },
  teal: { from: '#0D8DB8', to: '#2DD4BF', shadow: 'rgba(13, 141, 184, 0.55)' },
  emerald: { from: '#059669', to: '#34D399', shadow: 'rgba(5, 150, 105, 0.5)' },
  amber: { from: '#D97706', to: '#FBBF24', shadow: 'rgba(217, 119, 6, 0.5)' },
  rose: { from: '#E11D48', to: '#FB7185', shadow: 'rgba(225, 29, 72, 0.5)' },
  violet: { from: '#7C3AED', to: '#A78BFA', shadow: 'rgba(124, 58, 237, 0.5)' },
  indigo: { from: '#4F46E5', to: '#818CF8', shadow: 'rgba(79, 70, 229, 0.5)' },
  slate: { from: '#334155', to: '#64748B', shadow: 'rgba(51, 65, 85, 0.45)' },
  dark: { from: '#0F172A', to: '#1E3A5F', shadow: 'rgba(15, 23, 42, 0.55)' },
};

const ORB_SIZE: Record<IconSize, string> = {
  xs: 'w-7 h-7 rounded-lg',
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-2xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-16 h-16 rounded-3xl',
};

export interface IconOrbProps {
  icon: LucideIcon;
  tone?: OrbTone;
  size?: IconSize;
  animation?: IconAnimation;
  className?: string;
  iconClassName?: string;
  /** Adds a soft ping ring around the orb. */
  pulse?: boolean;
  /** Small badge rendered in the bottom-right corner (e.g. a count). */
  badge?: React.ReactNode;
  strokeWidth?: number;
}

export const IconOrb: React.FC<IconOrbProps> = ({
  icon,
  tone = 'teal',
  size = 'md',
  animation = 'float',
  className = '',
  iconClassName = '',
  pulse = false,
  badge,
  strokeWidth = 2.1,
}) => {
  const palette = ORB_TONES[tone];
  const style = {
    '--ep-orb-from': palette.from,
    '--ep-orb-to': palette.to,
    '--ep-orb-shadow': palette.shadow,
  } as React.CSSProperties;

  return (
    <span className={`ep-orb ${ORB_SIZE[size]} ${className}`.trim()} style={style}>
      {pulse && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit] border border-white/50 opacity-60"
          style={{ animation: 'epRing 2.4s ease-out infinite' }}
        />
      )}
      <AnimatedIcon
        icon={icon}
        animation={animation}
        size={size}
        strokeWidth={strokeWidth}
        className={iconClassName}
      />
      {badge != null && (
        <span className="absolute -bottom-1 -right-1 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-white text-slate-900 border border-slate-200 text-[9px] font-black flex items-center justify-center shadow-sm">
          {badge}
        </span>
      )}
    </span>
  );
};
