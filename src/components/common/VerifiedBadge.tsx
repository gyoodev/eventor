import React from 'react';

interface VerifiedBadgeProps {
  className?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({ className = '' }) => {
  return (
    <span className={`badge-verified ${className}`} title="Verified Business Identity">
      <i className="bi bi-patch-check-fill"></i>
      <span>VERIFIED</span>
    </span>
  );
};
