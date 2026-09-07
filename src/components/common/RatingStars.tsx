import React from 'react';
import { Star } from 'lucide-react';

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
  const starSize = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 text-amber-400">
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return (
              <Star
                key={i}
                className={`${starSize} fill-amber-400 text-amber-400`}
              />
            );
          } else if (i === fullStars && hasHalf) {
            return (
              <div key={i} className="relative">
                <Star className={`${starSize} text-slate-200 fill-slate-200`} />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className={`${starSize} fill-amber-400 text-amber-400`} />
                </div>
              </div>
            );
          } else {
            return (
              <Star
                key={i}
                className={`${starSize} text-slate-200 fill-slate-200`}
              />
            );
          }
        })}
      </div>
      {showNumber && (
        <span className={`font-bold text-slate-800 ${textSize}`}>
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className={`text-slate-400 ${size === 'sm' ? 'text-[11px]' : 'text-xs'}`}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
};
