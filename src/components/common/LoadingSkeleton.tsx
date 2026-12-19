import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-[1.75rem] border border-slate-200/80 shadow-sm overflow-hidden h-full">
      <div className="ep-skeleton !rounded-none" style={{ height: '208px', width: '100%' }} />
      <div className="p-5">
        <div className="flex justify-between mb-3">
          <span className="ep-skeleton h-4 w-1/3" />
          <span className="ep-skeleton h-4 w-1/5" />
        </div>
        <div className="ep-skeleton h-5 w-2/3 mb-2.5" />
        <div className="ep-skeleton h-4 w-1/2 mb-4" />
        <div className="ep-skeleton h-3 w-full mb-2" />
        <div className="ep-skeleton h-3 w-4/5 mb-5" />
        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <span className="ep-skeleton h-6 w-1/4" />
          <span className="ep-skeleton h-8 w-24 !rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="space-y-1">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3.5 border-b border-slate-100 last:border-0">
          <div className="ep-skeleton !rounded-full shrink-0" style={{ width: 40, height: 40 }} />
          <div className="flex-1 space-y-2">
            <div className="ep-skeleton h-4 w-2/5" />
            <div className="ep-skeleton h-3 w-1/4" />
          </div>
          <div className="ep-skeleton h-4 w-1/6" />
          <div className="ep-skeleton h-8 w-16 !rounded-xl" />
        </div>
      ))}
    </div>
  );
};
