import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Zap, MapPin } from 'lucide-react';
import type { Listing } from '../../types';
import StarRating from '../ui/StarRating';
import Badge from '../ui/Badge';
import { useWishlist } from '../../context/WishlistContext';
import { useNotification } from '../../context/NotificationContext';

interface ListingCardProps {
  listing: Listing;
  variant?: 'grid' | 'horizontal';
}

const ListingCard: React.FC<ListingCardProps> = ({ listing, variant = 'grid' }) => {
  const navigate = useNavigate();
  const { isInWishlist, toggle } = useWishlist();
  const { notify } = useNotification();
  const saved = isInWishlist(listing.id);

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nowSaved = toggle(listing.id);
    notify(nowSaved ? 'Added to wishlist' : 'Removed from wishlist', nowSaved ? 'success' : 'info');
  };

  if (variant === 'horizontal') {
    return (
      <div
        className="bg-white border border-[#E8E8E8] rounded-xl flex overflow-hidden cursor-pointer hover:border-[#E8472A]/40 hover:shadow-md transition-all mb-3"
        onClick={() => navigate(`/listing/${listing.id}`)}
      >
        <div className="relative w-56 flex-shrink-0">
          <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {listing.isSuperhost && <Badge variant="dark" className="text-[10px]">★ Featured</Badge>}
          </div>
          <button
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center"
            onClick={handleHeart}
          >
            <Heart size={14} className={saved ? 'fill-[#E8472A] text-[#E8472A]' : 'text-[#ccc]'} />
          </button>
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <StarRating rating={listing.rating} reviewCount={listing.reviewCount} />
            </div>
            <h3 className="text-base font-semibold text-[#111] mb-1 flex items-center gap-2">
              {listing.title}
              {listing.isVerified && (
                <span className="w-4 h-4 bg-[#1D9E75] rounded-full flex items-center justify-center text-white text-[9px]">✓</span>
              )}
            </h3>
            <p className="text-sm text-[#888] line-clamp-2 mb-3">{listing.description}</p>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-[#444]">
              <span className="flex items-center gap-1"><span>📞</span> Contact host</span>
              <span className="flex items-center gap-1"><MapPin size={13} /> {listing.location.city}, {listing.location.country}</span>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-[#111]">
                ${listing.price} <span className="text-sm font-normal text-[#888]">/ night</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#888]">
                {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden cursor-pointer hover:border-[#E8472A]/40 hover:shadow-md transition-all"
      onClick={() => navigate(`/listing/${listing.id}`)}
    >
      <div className="relative h-44">
        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
        {listing.isInstantBook && (
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-black/70 text-white text-[10px] px-2 py-1 rounded-md backdrop-blur-sm">
            <Zap size={9} /> Instant Book
          </div>
        )}
        {listing.isNew && (
          <div className="absolute top-2.5 left-2.5 bg-[#E8472A] text-white text-[10px] px-2 py-1 rounded-md font-medium">New</div>
        )}
        <button
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center"
          onClick={handleHeart}
        >
          <Heart size={13} className={saved ? 'fill-[#E8472A] text-[#E8472A]' : 'text-[#ccc]'} />
        </button>
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-sm font-medium text-[#111] leading-snug flex-1">{listing.title}</h3>
          <StarRating rating={listing.rating} showCount={false} />
        </div>
        <div className="flex items-center gap-1 text-xs text-[#888] mb-2">
          <MapPin size={11} />
          {listing.location.city}, {listing.location.country}
        </div>
        <div className="flex flex-wrap gap-1 mb-2.5">
          {listing.amenities.slice(0, 3).map(a => (
            <span key={a} className="text-[10px] text-[#888] flex items-center gap-1">• {a}</span>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-[#F0F0F0] pt-2.5">
          <div>
            <span className="text-sm font-semibold text-[#111]">${listing.price}</span>
            <span className="text-xs text-[#888]"> / night</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#888] border border-[#E8E8E8]">
            {listing.type}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
