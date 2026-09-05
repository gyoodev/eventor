import React from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  actionLink?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  actionLink,
}) => {
  return (
    <div className="text-center py-5 px-3 bg-white rounded-4 border border-light shadow-sm my-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 80, height: 80, backgroundColor: '#E0F4FB', color: '#0D8DB8' }}
      >
        <i className={`bi ${icon} fs-1`}></i>
      </div>
      <h4 className="fw-bold text-dark mb-2">{title}</h4>
      <p className="text-muted mx-auto mb-4" style={{ maxWidth: 450, fontSize: '0.95rem' }}>
        {description}
      </p>
      {actionText && (
        <>
          {actionLink ? (
            <a href={actionLink} className="btn btn-primary px-4 py-2 rounded-pill shadow-sm">
              {actionText}
            </a>
          ) : (
            <button onClick={onAction} className="btn btn-primary px-4 py-2 rounded-pill shadow-sm">
              {actionText}
            </button>
          )}
        </>
      )}
    </div>
  );
};
