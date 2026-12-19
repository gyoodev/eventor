import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const TONE_CLASSES: Record<AlertTone, string> = {
  info: 'bg-cyan-50 border-cyan-200 text-cyan-900',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  warning: 'bg-amber-50 border-amber-200 text-amber-900',
  danger: 'bg-rose-50 border-rose-200 text-rose-900',
};

const ICON_CLASSES: Record<AlertTone, string> = {
  info: 'text-cyan-600',
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  danger: 'text-rose-600',
};

const ICONS: Record<AlertTone, React.ComponentType<{ className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title?: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({ tone = 'info', title, children, className = '', ...rest }) => {
  const Icon = ICONS[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={['flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed', TONE_CLASSES[tone], className].join(' ')}
      {...rest}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${ICON_CLASSES[tone]}`} aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        {title && <span className="block font-extrabold">{title}</span>}
        {children && <div className="opacity-90">{children}</div>}
      </div>
    </div>
  );
};
