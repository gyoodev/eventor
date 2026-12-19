import React from 'react';

export type BadgeTone = 'neutral' | 'info' | 'cyan' | 'success' | 'warning' | 'danger' | 'dark' | 'glass';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  info: 'bg-blue-100 text-blue-800 border-blue-200',
  cyan: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-100 text-amber-900 border-amber-200',
  danger: 'bg-rose-100 text-rose-800 border-rose-200',
  dark: 'bg-slate-900 text-white border-slate-900',
  glass: 'bg-white/10 text-white border-white/20',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', icon, children, className = '', ...rest }) => (
  <span
    className={[
      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold leading-5 whitespace-nowrap',
      TONE_CLASSES[tone],
      className,
    ].join(' ')}
    {...rest}
  >
    {icon}
    {children}
  </span>
);
