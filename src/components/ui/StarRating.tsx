import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  reviewCount,
  size = 'sm',
  showCount = true,
}) => {
  const sizes = { sm: 12, md: 14, lg: 18 };
  const px = sizes[size];

  return (
    <div className="flex items-center gap-1">
      <Star size={px} className="fill-[#E8472A] text-[#E8472A]" />
      <span className="text-[#E8472A] font-semibold" style={{ fontSize: px + 1 }}>
        {rating.toFixed(2)}
      </span>
      {showCount && reviewCount !== undefined && (
        <span className="text-[#888888]" style={{ fontSize: px }}>
          · {reviewCount.toLocaleString()} reviews
        </span>
      )}
    </div>
  );
};

export default StarRating;
