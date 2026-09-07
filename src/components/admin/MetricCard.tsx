import React from 'react';
import { ArrowUpRight, ArrowDownRight, LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon?: string;
  IconComponent?: LucideIcon;
  color?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  IconComponent,
  color = '#0D8DB8',
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between hover:border-cyan-500/30 transition-all">
      <div className="flex items-center justify-between mb-4">
        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
          {title}
        </span>
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}15`, color }}
        >
          {IconComponent ? (
            <IconComponent className="w-5 h-5" />
          ) : icon ? (
            <i className={`bi ${icon} text-lg`}></i>
          ) : null}
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-2xl font-black text-slate-900 tracking-tight font-mono">{value}</h3>
        {change && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
              isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            <span>{change}</span>
          </span>
        )}
      </div>
    </div>
  );
};
