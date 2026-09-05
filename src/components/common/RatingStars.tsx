import React from 'react';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  size = 'md',
  showNumber = true,
}) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.4;
  const starClass = size === 'sm' ? 'fs-7' : size === 'lg' ? 'fs-5' : 'fs-6';

  return (
    <div className="d-inline-flex align-items-center gap-1">
      <div className={`text-warning ${starClass} d-flex align-items-center`}>
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return <i key={i} className="bi bi-star-fill me-0.5"></i>;
          } else if (i === fullStars && hasHalf) {
            return <i key={i} className="bi bi-star-half me-0.5"></i>;
          } else {
            return <i key={i} className="bi bi-star text-black-50 me-0.5"></i>;
          }
        })}
      </div>
      {showNumber && (
        <span className="fw-bold text-dark ms-1" style={{ fontSize: size === 'sm' ? '0.8rem' : '0.9rem' }}>
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className="text-muted ms-1" style={{ fontSize: size === 'sm' ? '0.75rem' : '0.85rem' }}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
};
