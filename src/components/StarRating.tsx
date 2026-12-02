import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  onClickCount?: () => void;
}

export function StarRating({
  rating,
  reviewCount,
  size = 'sm',
  onClickCount,
}: StarRatingProps) {
  const rounded = Math.round(rating * 2) / 2;
  const starSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const textSize = size === 'sm' ? 'text-xs' : 'text-[0.84rem]';

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${textSize}`}
      aria-label={`Rated ${rating.toFixed(1)} out of 5${
        reviewCount !== undefined ? ` from ${reviewCount} reviews` : ''
      }`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => {
          const isFilled = rounded >= index;
          const isHalf = !isFilled && rounded >= index - 0.5;

          return (
            <span key={index} className="relative inline-flex">
              <Star
                className={`${starSize} text-[#DDD3C3]`}
                strokeWidth={1.6}
                fill="none"
              />
              {(isFilled || isHalf) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isHalf ? '50%' : '100%' }}
                >
                  <Star
                    className={`${starSize} text-[#A87D28]`}
                    strokeWidth={1.6}
                    fill="#A87D28"
                  />
                </span>
              )}
            </span>
          );
        })}
      </span>

      <span className="font-semibold tabular-nums text-[#181411]">
        {rating.toFixed(1)}
      </span>

      {reviewCount !== undefined && (
        <>
          <span className="text-[#B5A796]" aria-hidden="true">
            ·
          </span>
          {onClickCount ? (
            <button
              type="button"
              onClick={onClickCount}
              className="tabular-nums text-[#5E5348] underline decoration-[#D6C9B4] underline-offset-2 transition-colors hover:text-[#87631F] hover:decoration-[#87631F] cursor-pointer"
            >
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </button>
          ) : (
            <span className="tabular-nums text-[#5E5348]">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          )}
        </>
      )}
    </div>
  );
}
