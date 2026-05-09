import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Share2, Heart, Flag, Wifi, ChefHat, Wind, WashingMachine, Tv, ArrowUpDown, Coffee, Shirt, ShieldCheck, Zap, DoorOpen, RefreshCw, MapPin, Users, Home, Star, ChevronRight } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import StarRating from '../components/ui/StarRating';
import Button from '../components/ui/Button';
import { mockListings, mockReviews } from '../data/mockData';
import { useBooking } from '../context/BookingContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { getOrCreateThread } from '../services/storage';

const amenityIcons: Record<string, React.ReactNode> = {
  'WiFi': <Wifi size={18} className="text-[#E8472A]" />,
  'Kitchen': <ChefHat size={18} className="text-[#E8472A]" />,
  'Air conditioning': <Wind size={18} className="text-[#E8472A]" />,
  'Washer': <WashingMachine size={18} className="text-[#E8472A]" />,
  'Smart TV': <Tv size={18} className="text-[#E8472A]" />,
  'Lift access': <ArrowUpDown size={18} className="text-[#E8472A]" />,
  'Coffee machine': <Coffee size={18} className="text-[#E8472A]" />,
  'Iron': <Shirt size={18} className="text-[#E8472A]" />,
  'First aid kit': <ShieldCheck size={18} className="text-[#E8472A]" />,
};

const ListingDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setBooking } = useBooking();
  const { user } = useAuth();
  const { isInWishlist, toggle } = useWishlist();
  const { notify } = useNotification();
  const listing = mockListings.find(l => l.id === id) || mockListings[0];
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const saved = isInWishlist(listing.id);

  const nights = checkIn && checkOut
    ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 5;
  const subtotal = listing.price * nights;
  const cleaningFee = 45;
  const serviceFee = Math.round(subtotal * 0.12);
  const taxes = Math.round(subtotal * 0.1);
  const total = subtotal + cleaningFee + serviceFee + taxes;

  const highlights = [
    { icon: <Zap size={22} className="text-[#E8472A]" />, title: 'Instant Book', desc: 'Book without waiting for host approval' },
    { icon: <DoorOpen size={22} className="text-[#E8472A]" />, title: 'Self check-in', desc: 'Smart lock — check in with a code' },
    { icon: <ShieldCheck size={22} className="text-[#E8472A]" />, title: 'StayEase Cover', desc: 'Up to $1M in property damage protection' },
    { icon: <RefreshCw size={22} className="text-[#E8472A]" />, title: 'Free cancellation', desc: 'Cancel up to 5 days before check-in' },
  ];

  const ratingCategories = [
    { label: 'Cleanliness',    val: 97,  color: '#06B6D4', bg: '#E0F7FA' },
    { label: 'Accuracy',       val: 99,  color: '#3B82F6', bg: '#EFF6FF' },
    { label: 'Check-in',       val: 95,  color: '#8B5CF6', bg: '#F3F0FF' },
    { label: 'Communication',  val: 98,  color: '#F59E0B', bg: '#FFFBEB' },
    { label: 'Location',       val: 100, color: '#10B981', bg: '#ECFDF5' },
    { label: 'Value',          val: 93,  color: '#EC4899', bg: '#FDF2F8' },
  ];

  const similarListings = mockListings
    .filter(l => l.id !== listing.id && (l.type === listing.type || l.location.country === listing.location.country))
    .slice(0, 6);


  const handleReserve = () => {
    const resolvedNights = checkIn && checkOut
      ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
      : 5;
    const resolvedSubtotal = listing.price * resolvedNights;
    const resolvedCleaning = 45;
    const resolvedService = Math.round(resolvedSubtotal * 0.12);
    const resolvedTaxes = Math.round(resolvedSubtotal * 0.1);
    setBooking({
      listingId: listing.id,
      checkIn: checkIn || new Date().toISOString().split('T')[0],
      checkOut: checkOut || new Date(Date.now() + resolvedNights * 86400000).toISOString().split('T')[0],
      guestCount,
      nights: resolvedNights,
      pricePerNight: listing.price,
      cleaningFee: resolvedCleaning,
      serviceFee: resolvedService,
      taxes: resolvedTaxes,
      total: resolvedSubtotal + resolvedCleaning + resolvedService + resolvedTaxes,
    });
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* BREADCRUMB */}
      <div className="px-7 py-3 text-sm text-[#888] border-b border-[#E8E8E8] flex items-center gap-2">
        <button onClick={() => navigate('/')} className="text-[#E8472A] hover:underline">Home</button>
        <span>/</span>
        <button onClick={() => navigate('/search')} className="text-[#E8472A] hover:underline">Stays</button>
        <span>/</span>
        <span>{listing.location.city}, {listing.location.country}</span>
        <span>/</span>
        <span className="text-[#111] font-medium">{listing.title}</span>
      </div>

      {/* GALLERY */}
      <div className="grid grid-cols-2 gap-1 h-[420px]">
        <div className="relative overflow-hidden">
          <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-sm px-3 py-1.5 rounded-md backdrop-blur-sm">📷 Main Photo</div>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {listing.images.slice(1, 5).map((img, i) => (
            <div key={i} className="relative overflow-hidden">
              <img src={img} alt="" className="w-full h-full object-cover" />
              {i === 3 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer hover:bg-black/60 transition-colors">
                  <span className="text-white text-base font-semibold">+ {listing.images.length - 4} photos</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-6xl mx-auto w-full px-7 py-8 grid grid-cols-[1fr_400px] gap-10">

        {/* ── LEFT COLUMN ── */}
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-[#111] mb-4 tracking-tight leading-snug">{listing.title}</h1>

          <div className="flex items-center gap-5 mb-5 flex-wrap">
            <StarRating rating={listing.rating} reviewCount={listing.reviewCount} size="md" />
            <div className="flex items-center gap-2 text-base text-[#888]"><MapPin size={15} /> <strong className="text-[#111]">{listing.location.city}, {listing.location.country}</strong></div>
            <div className="flex items-center gap-2 text-base text-[#888]"><Home size={15} /> {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}</div>
            <div className="flex items-center gap-2 text-base text-[#888]"><Users size={15} /> Up to {listing.maxGuests} guests</div>
            {listing.isVerified && <span className="bg-[#E1F5EE] text-[#0F6E56] text-sm px-3 py-1 rounded-full font-medium flex items-center gap-1.5"><ShieldCheck size={13} /> Verified</span>}
            {listing.isSuperhost && <span className="bg-[#FEF0EE] text-[#E8472A] text-sm px-3 py-1 rounded-full font-medium">⭐ Superhost</span>}
          </div>

          <div className="flex gap-2.5 mb-7">
            <button className="flex items-center gap-2 text-sm text-[#444] border border-[#E8E8E8] rounded-lg px-4 py-2.5 hover:border-[#E8472A] hover:text-[#E8472A] transition-colors"><Share2 size={15} /> Share</button>
            <button
              onClick={() => {
                const nowSaved = toggle(listing.id);
                notify(nowSaved ? 'Saved to wishlist' : 'Removed from wishlist', nowSaved ? 'success' : 'info');
              }}
              className={`flex items-center gap-2 text-sm border rounded-lg px-4 py-2.5 transition-colors ${saved ? 'border-[#E8472A] text-[#E8472A] bg-[#FEF0EE]' : 'border-[#E8E8E8] text-[#444] hover:border-[#E8472A] hover:text-[#E8472A]'}`}
            ><Heart size={15} /> {saved ? 'Saved' : 'Save'}</button>
            <button className="flex items-center gap-2 text-sm text-[#444] border border-[#E8E8E8] rounded-lg px-4 py-2.5 hover:border-[#E8472A] hover:text-[#E8472A] transition-colors"><Flag size={15} /> Report</button>
          </div>

          <hr className="border-[#E8E8E8] mb-6" />

          {/* HIGHLIGHTS */}
          <h2 className="font-heading text-xl font-bold text-[#111] mb-4">What this place offers</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {highlights.map(h => (
              <div key={h.title} className="border border-[#E8E8E8] rounded-xl p-4 flex items-start gap-4">
                <div className="w-11 h-11 bg-[#FEF0EE] rounded-xl flex items-center justify-center flex-shrink-0">{h.icon}</div>
                <div>
                  <h4 className="text-base font-semibold text-[#111] mb-1">{h.title}</h4>
                  <p className="text-sm text-[#888] leading-relaxed">{h.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <hr className="border-[#E8E8E8] mb-6" />

          {/* ABOUT */}
          <h2 className="font-heading text-xl font-bold text-[#111] mb-3">About this space</h2>
          <p className="text-base text-[#555] leading-relaxed mb-3">{listing.description}</p>
          <button className="text-sm text-[#E8472A] font-medium hover:underline">Read more ↓</button>

          <hr className="border-[#E8E8E8] my-6" />

          {/* AMENITIES */}
          <h2 className="font-heading text-xl font-bold text-[#111] mb-4">Amenities</h2>
          <div className="grid grid-cols-3 gap-3 mb-5">
            {listing.amenities.map(a => (
              <div key={a} className="flex items-center gap-3 border border-[#E8E8E8] rounded-xl px-4 py-3.5 text-base text-[#444] font-medium hover:border-[#E8472A]/40 hover:bg-[#FEF0EE]/30 transition-colors">
                {amenityIcons[a] || <span className="w-[18px] h-[18px] flex items-center justify-center text-[#E8472A] font-bold">·</span>} {a}
              </div>
            ))}
          </div>

          <hr className="border-[#E8E8E8] my-6" />

          {/* REVIEWS */}
          <h2 className="font-heading text-xl font-bold text-[#111] mb-5">Guest Reviews</h2>
          <div className="bg-[#F9F9F9] rounded-2xl p-6 mb-5">
            <div className="flex items-center gap-8 mb-6">
              <div className="text-center flex-shrink-0">
                <strong className="font-heading text-6xl font-extrabold text-[#111] block leading-none">{listing.rating.toFixed(2)}</strong>
                <div className="flex justify-center my-2"><StarRating rating={listing.rating} showCount={false} /></div>
                <span className="text-sm text-[#888]">{listing.reviewCount.toLocaleString()} reviews</span>
              </div>
              <div className="flex-1 space-y-3">
                {ratingCategories.map(cat => (
                  <div key={cat.label} className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-sm text-[#555] w-32 font-medium">{cat.label}</span>
                    <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: cat.bg }}>
                      <div className="h-2.5 rounded-full transition-all" style={{ width: `${cat.val}%`, backgroundColor: cat.color }} />
                    </div>
                    <span className="text-sm font-bold w-8 text-right" style={{ color: cat.color }}>{(cat.val / 20).toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Category chips */}
            <div className="flex flex-wrap gap-2 pt-4 border-t border-[#E8E8E8]">
              {ratingCategories.map(cat => (
                <span key={cat.label} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full" style={{ backgroundColor: cat.bg, color: cat.color }}>
                  <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: cat.color }} />
                  {cat.label} · {(cat.val / 20).toFixed(1)}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {mockReviews.map(review => (
              <div key={review.id} className="border border-[#E8E8E8] rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-[#185FA5] flex items-center justify-center text-white font-semibold text-base flex-shrink-0">
                    {review.author.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-base font-semibold text-[#111]">{review.author.name}</div>
                    <div className="text-sm text-[#888]">{review.createdAt}</div>
                  </div>
                </div>
                <div className="flex gap-1 mb-2">{Array(5).fill(0).map((_, i) => <Star key={i} size={14} className={i < review.rating ? 'fill-[#E8472A] text-[#E8472A]' : 'fill-[#DDD] text-[#DDD]'} />)}</div>
                <p className="text-base text-[#555] leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>

          <hr className="border-[#E8E8E8] my-6" />

          {/* HOST */}
          <h2 className="font-heading text-xl font-bold text-[#111] mb-5">Meet your host</h2>
          <div className="border border-[#E8E8E8] rounded-2xl p-6 flex gap-5 items-start">
            <div className="w-20 h-20 rounded-full bg-[#E8472A] flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
              {listing.host.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
              <div className="text-xl font-bold text-[#111] mb-1">{listing.host.name}</div>
              <div className="text-sm text-[#888] mb-4">{listing.host.isSuperhost ? 'Superhost' : 'Host'} · Member since {listing.host.memberSince}</div>
              <div className="flex gap-6 mb-4">
                {[['342', 'Reviews'], ['4.98', 'Rating'], ['100%', 'Response rate'], ['<1hr', 'Response time']].map(([v, l]) => (
                  <div key={l} className="text-center">
                    <strong className="text-xl font-bold text-[#111] block">{v}</strong>
                    <span className="text-sm text-[#888]">{l}</span>
                  </div>
                ))}
              </div>
              {listing.host.bio && <p className="text-base text-[#555] leading-relaxed mb-4">{listing.host.bio}</p>}
              <button
                onClick={() => {
                  if (!user) { navigate('/login'); return; }
                  getOrCreateThread(user.id, listing.host.id, listing.id);
                  navigate('/messages');
                }}
                className="bg-[#111] text-white text-base font-semibold px-6 py-3 rounded-xl hover:bg-[#333] transition-colors"
              >Message host</button>
            </div>
          </div>

        </div>

        {/* ── BOOKING WIDGET ── */}
        <div>
          <div className="border border-[#E8E8E8] rounded-2xl p-6 sticky top-20 shadow-lg bg-white">
            {/* Price */}
            <div className="flex items-baseline gap-2 mb-1.5">
              <strong className="font-heading text-4xl font-extrabold text-[#111]">${listing.price}</strong>
              <span className="text-base text-[#888] font-medium">/ night</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#888] mb-5">
              <Star size={14} className="fill-[#E8472A] text-[#E8472A]" />
              <span className="font-semibold text-[#111]">{listing.rating}</span>
              · {listing.reviewCount.toLocaleString()} reviews
            </div>

            {listing.isInstantBook && (
              <div className="flex items-center gap-2 bg-[#E1F5EE] text-[#0F6E56] text-sm px-3.5 py-2.5 rounded-xl mb-4 font-semibold">
                <Zap size={14} /> Instant Book available
              </div>
            )}

            {/* Date inputs */}
            <div className="border-2 border-[#E8E8E8] rounded-xl overflow-hidden mb-3 focus-within:border-[#E8472A] transition-colors">
              <div className="grid grid-cols-2 divide-x-2 divide-[#E8E8E8]">
                <div className="p-4 hover:bg-[#F9F9F9] cursor-pointer">
                  <label className="block text-xs font-bold text-[#111] uppercase tracking-widest mb-1.5">CHECK IN</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={e => setCheckIn(e.target.value)}
                    className="text-base text-[#444] outline-none bg-transparent w-full cursor-pointer font-medium"
                  />
                </div>
                <div className="p-4 hover:bg-[#F9F9F9] cursor-pointer">
                  <label className="block text-xs font-bold text-[#111] uppercase tracking-widest mb-1.5">CHECK OUT</label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    className="text-base text-[#444] outline-none bg-transparent w-full cursor-pointer font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Guests */}
            <div className="border-2 border-[#E8E8E8] rounded-xl px-4 py-4 mb-5 flex items-center justify-between hover:border-[#E8472A] transition-colors cursor-pointer">
              <div>
                <label className="block text-xs font-bold text-[#111] uppercase tracking-widest mb-1">GUESTS</label>
                <span className="text-base text-[#444] font-medium">{guestCount} guest{guestCount > 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                  className="w-8 h-8 rounded-full border-2 border-[#E8E8E8] text-lg flex items-center justify-center hover:border-[#E8472A] hover:text-[#E8472A] transition-colors font-bold"
                >−</button>
                <span className="text-base font-bold text-[#111] w-4 text-center">{guestCount}</span>
                <button
                  onClick={() => setGuestCount(Math.min(listing.maxGuests, guestCount + 1))}
                  className="w-8 h-8 rounded-full border-2 border-[#E8E8E8] text-lg flex items-center justify-center hover:border-[#E8472A] hover:text-[#E8472A] transition-colors font-bold"
                >+</button>
              </div>
            </div>

            {/* Reserve button */}
            <button
              onClick={handleReserve}
              className="w-full bg-[#E8472A] text-white text-lg font-bold py-4 rounded-xl hover:bg-[#C93D22] transition-colors mb-3 tracking-wide"
            >
              Reserve
            </button>
            <p className="text-sm text-[#888] text-center mb-5 font-medium">You won't be charged yet</p>

            {/* Price breakdown */}
            <div className="border-t-2 border-[#E8E8E8] pt-5 space-y-3">
              <div className="flex justify-between text-base text-[#555]">
                <span>${listing.price} × {nights} nights</span>
                <span className="font-medium text-[#111]">${subtotal}</span>
              </div>
              <div className="flex justify-between text-base text-[#555]">
                <span>Cleaning fee</span>
                <span className="font-medium text-[#111]">${cleaningFee}</span>
              </div>
              <div className="flex justify-between text-base text-[#555]">
                <span>StayEase service fee</span>
                <span className="font-medium text-[#111]">${serviceFee}</span>
              </div>
              <div className="flex justify-between text-base text-[#555]">
                <span>Taxes</span>
                <span className="font-medium text-[#111]">${taxes}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#111] border-t-2 border-[#E8E8E8] pt-4">
                <span>Total</span>
                <span>${total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SIMILAR LISTINGS ── */}
      {similarListings.length > 0 && (
        <section className="bg-white border-t border-[#E8E8E8] py-16 px-7">
          <div className="max-w-6xl mx-auto">
            {/* Section header */}
            <div className="text-center mb-10">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="w-10 h-px bg-[#E8472A]" />
                <em className="font-script text-2xl text-[#E8472A] not-italic" style={{ fontFamily: "'Dancing Script', cursive" }}>Similar Listings</em>
                <div className="w-10 h-px bg-[#E8472A]" />
              </div>
              <h2 className="font-heading text-4xl font-extrabold text-[#111] mb-4 leading-tight">
                Similar Listings You May Like
              </h2>
              <p className="text-base text-[#888]">
                Discover exciting categories.{' '}
                <span className="text-[#E8472A] font-semibold">Find what you're looking for.</span>
              </p>
            </div>

            {/* Cards row */}
            <div className="grid grid-cols-3 gap-6">
              {similarListings.map((l, idx) => (
                <div
                  key={l.id}
                  onClick={() => navigate(`/listing/${l.id}`)}
                  className="bg-white border border-[#E8E8E8] rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl hover:border-[#E8472A]/40 transition-all group"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={l.images[0]}
                      alt={l.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Discount badge */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      <span className="bg-[#E8472A] text-white text-xs font-bold px-2.5 py-1 rounded-md">
                        10% OFF
                      </span>
                      <span className="bg-[#E8472A] text-white text-[10px] font-semibold px-2.5 py-1 rounded-md whitespace-nowrap">
                        $100 off $399: {['eblwc', 'stay10', 'saver'][idx % 3]}
                      </span>
                    </div>
                    {/* Heart & search overlay */}
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        onClick={e => { e.stopPropagation(); toggle(l.id); notify('Wishlist updated', 'success'); }}
                        className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow hover:bg-white transition-colors"
                      >
                        <Heart size={15} className={isInWishlist(l.id) ? 'fill-[#E8472A] text-[#E8472A]' : 'text-[#888]'} />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-1.5">
                      <h3 className="text-base font-semibold text-[#111] leading-snug flex-1 pr-2">{l.title}</h3>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Star size={13} className="fill-[#E8472A] text-[#E8472A]" />
                        <span className="text-sm font-semibold text-[#111]">{l.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-[#888] mb-3">
                      <MapPin size={12} /> {l.location.city}, {l.location.country}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-[#111]">${Math.round(l.price * 0.9)}</span>
                        <span className="text-sm text-[#888]"> / night</span>
                        <span className="text-sm text-[#888] line-through ml-2">${l.price}</span>
                      </div>
                      <span className="text-xs bg-[#FEF0EE] text-[#E8472A] px-2 py-1 rounded-full font-semibold capitalize">{l.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Browse all link */}
            <div className="text-center mt-10">
              <button
                onClick={() => navigate('/search')}
                className="inline-flex items-center gap-2 text-base font-semibold text-[#E8472A] border-2 border-[#E8472A] px-8 py-3.5 rounded-xl hover:bg-[#E8472A] hover:text-white transition-colors"
              >
                Browse all listings <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default ListingDetailPage;
