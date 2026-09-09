import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden h-full animate-pulse">
      <div className="bg-slate-200/70" style={{ height: '220px', width: '100%' }} />
      <div className="p-5">
        <div className="flex justify-between mb-3">
          <span className="h-4 w-1/4 bg-slate-200/70 rounded-full" />
          <span className="h-4 w-1/5 bg-slate-200/70 rounded-full" />
        </div>
        <div className="h-5 w-2/3 bg-slate-200/70 rounded-lg mb-2" />
        <div className="h-4 w-1/2 bg-slate-200/70 rounded-lg mb-4" />
        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <span className="h-5 w-1/4 bg-slate-200/70 rounded-full" />
          <span className="h-8 w-24 bg-slate-200/70 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="space-y-1 animate-pulse">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3.5 border-b border-slate-100 last:border-0">
          <div className="rounded-full bg-slate-200/70 shrink-0" style={{ width: 40, height: 40 }} />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/5 bg-slate-200/70 rounded-lg" />
            <div className="h-3 w-1/4 bg-slate-200/70 rounded-lg" />
          </div>
          <div className="h-4 w-1/6 bg-slate-200/70 rounded-lg" />
          <div className="h-8 w-16 bg-slate-200/70 rounded-xl" />
        </div>
      ))}
    </div>
  );
};
