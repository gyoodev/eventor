import React from 'react';
import { Inbox, ArrowRight } from 'lucide-react';
import { AnimatedIcon, IconOrb } from '../ui/AnimatedIcon';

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
    <div className="relative text-center py-16 px-6 bg-white rounded-[2rem] border border-slate-200/80 shadow-sm my-4 overflow-hidden">
      <div className="ep-mesh absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
      <div className="relative">
        <div className="flex justify-center mb-5">
          <IconOrb icon={Inbox} tone="cyan" size="xl" animation="float" pulse />
        </div>
        <h4 className="text-xl font-black text-slate-900 mb-2 tracking-tight">{title}</h4>
        <p className="text-slate-500 mx-auto mb-7 text-sm leading-relaxed max-w-md">
          {description}
        </p>
        {actionText && (
          <>
            {actionLink ? (
              <a
                href={actionLink}
                className="btn-primary-modern inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold"
              >
                {actionText}
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onAction}
                className="btn-primary-modern inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold cursor-pointer"
              >
                <AnimatedIcon icon={ArrowRight} size="sm" animation="hover" />
                {actionText}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
