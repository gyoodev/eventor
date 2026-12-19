import React from 'react';
import { ArrowUpRight, ArrowDownRight, LucideIcon, Activity } from 'lucide-react';
import { IconOrb, OrbTone } from '../ui/AnimatedIcon';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon?: string;
  IconComponent?: LucideIcon;
  color?: string;
}

const TONE_BY_COLOR: Record<string, OrbTone> = {
  '#0D8DB8': 'teal',
  '#0EA5E9': 'cyan',
  '#134576': 'indigo',
  '#10B981': 'emerald',
  '#059669': 'emerald',
  '#F59E0B': 'amber',
  '#D97706': 'amber',
  '#EF4444': 'rose',
  '#E11D48': 'rose',
  '#6366F1': 'indigo',
  '#7C3AED': 'violet',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  IconComponent,
  color = '#0D8DB8',
}) => {
  const tone = TONE_BY_COLOR[color] ?? 'teal';
  const Icon = IconComponent ?? Activity;

  return (
    <div className="ep-card ep-card-sheen group p-5 flex flex-col justify-between min-h-[9.5rem]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 block truncate">
            {title}
          </span>
          <div className="text-2xl sm:text-[1.7rem] font-black text-slate-900 mt-2 tabular-nums tracking-tight leading-none">
            {value}
          </div>
        </div>
        <IconOrb icon={Icon} tone={tone} size="lg" animation="float" />
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        {change ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold border ${
              isPositive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                : 'bg-rose-50 text-rose-700 border-rose-200/80'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3 h-3" />
            ) : (
              <ArrowDownRight className="w-3 h-3" />
            )}
            <span className="truncate max-w-[11rem]">{change}</span>
          </span>
        ) : (
          <span />
        )}

        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-pulse" />
          live
        </span>
      </div>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};
