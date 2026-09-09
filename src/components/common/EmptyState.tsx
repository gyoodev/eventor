import React from 'react';
import { Inbox, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  actionLink?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  actionLink,
}) => {
  return (
    <div className="text-center py-16 px-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm my-4">
      <div
        className="inline-flex items-center justify-center rounded-2xl mb-4"
        style={{ width: 72, height: 72, backgroundColor: '#E0F4FB', color: '#0D8DB8' }}
      >
        <Inbox className="w-8 h-8" />
      </div>
      <h4 className="text-xl font-bold text-slate-900 mb-2">{title}</h4>
      <p className="text-slate-500 mx-auto mb-6 text-sm leading-relaxed" style={{ maxWidth: 420 }}>
        {description}
      </p>
      {actionText && (
        <>
          {actionLink ? (
            <a
              href={actionLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition-all shadow-md shadow-cyan-600/20"
            >
              {actionText}
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <button
              onClick={onAction}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
            >
              {actionText}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </>
      )}
    </div>
  );
};
