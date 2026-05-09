import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Heart, MessageSquare, Star, CreditCard,
  User, Settings, LogOut, List, Bookmark, Plus, Send, Check,
  ShieldCheck, Upload, X, Home, Building2, TreePine, Waves, Leaf, DoorOpen,
  MapPin, Wifi, WavesLadder, Car, UtensilsCrossed, Wind, PawPrint, Dumbbell,
  WashingMachine, Tv, Coffee, Flame, Eye, ChevronRight, Headphones,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { mockBookings, mockListings, mockUsers } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotification } from '../context/NotificationContext';
import {
  getBookings, cancelBooking, addReview, hasReviewedBooking,
  getThreads, sendMessage, getHostListings, addHostListing,
  getActiveListings,
  type StoredBooking, type StoredThread, type StoredListing,
} from '../services/storage';
import type { Listing } from '../types';

// ─── SHARED HELPERS ───────────────────────────────────────────────────────────

const fmtDate = (d: string) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
};

const statusCls: Record<string, string> = {
  confirmed: 'bg-[#E1F5EE] text-[#085041]',
  completed: 'bg-[#F5F5F5] text-[#888]',
  cancelled: 'bg-[#FCEBEB] text-[#A32D2D]',
  pending:   'bg-[#FAEEDA] text-[#633806]',
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const ProfileSidebar: React.FC<{ active: string; onSelect: (s: string) => void }> = ({ active, onSelect }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = [
    { id: 'dashboard', label: 'Dashboard',  icon: <LayoutDashboard size={16} /> },
    { id: 'trips',     label: 'My Trips',    icon: <Calendar size={16} /> },
    { id: 'wishlist',  label: 'Wishlist',    icon: <Heart size={16} /> },
    { id: 'messages',  label: 'Messages',    icon: <MessageSquare size={16} /> },
    { id: 'reviews',   label: 'Reviews',     icon: <Star size={16} /> },
    { id: 'payments',  label: 'Payments',    icon: <CreditCard size={16} /> },
    { id: 'profile',   label: 'Edit Profile', icon: <User size={16} /> },
    { id: 'settings',  label: 'Settings',    icon: <Settings size={16} /> },
  ];
  return (
    <div className="w-60 flex-shrink-0 bg-white border-r border-[#E8E8E8]">
      <div className="p-5 border-b border-[#E8E8E8] text-center">
        <div className="w-16 h-16 rounded-full bg-[#E8472A] flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
          {user?.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div className="text-sm font-semibold text-[#111]">{user?.name}</div>
        <div className="text-xs text-[#888] mb-2">Member since {user?.memberSince}</div>
        <div className="flex gap-1.5 justify-center flex-wrap">
          {user?.isVerified && <span className="bg-[#E1F5EE] text-[#0F6E56] text-[10px] px-2 py-0.5 rounded-full font-medium">✓ Verified</span>}
          <span className="bg-[#FEF0EE] text-[#E8472A] text-[10px] px-2 py-0.5 rounded-full font-medium">★ Trusted</span>
        </div>
      </div>
      <div className="py-2">
        {items.map(item => (
          <button key={item.id} onClick={() => onSelect(item.id)} className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-sm transition-colors ${active === item.id ? 'bg-[#FEF0EE] text-[#E8472A] font-medium border-l-[3px] border-[#E8472A]' : 'text-[#444] hover:bg-[#F5F5F5]'}`}>
            {item.icon} {item.label}
          </button>
        ))}
        <hr className="border-[#E8E8E8] my-2" />
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center gap-2.5 px-5 py-2.5 text-sm text-[#888] hover:bg-[#F5F5F5]"
        ><LogOut size={16} /> Log out</button>
      </div>
    </div>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const DashboardSection: React.FC = () => {
  const { user } = useAuth();
  const realBookings = user ? getBookings(user.id) : [];
  const allBookings = [...realBookings, ...mockBookings];
  const confirmed = allBookings.filter(b => b.status === 'confirmed').length;
  const completed = allBookings.filter(b => b.status === 'completed').length;

  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-[#111] mb-1">Welcome back, {user?.name.split(' ')[0]} 👋</h2>
      <p className="text-sm text-[#888] mb-5">Here's your activity overview</p>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          [String(allBookings.length), 'Total trips'],
          [String(confirmed),          'Upcoming'],
          ['4.9',                      'Avg rating'],
          [String(completed),          'Completed stays'],
        ].map(([v, l]) => (
          <div key={l} className="bg-white border border-[#E8E8E8] rounded-xl p-4 text-center">
            <strong className="font-heading text-2xl font-bold text-[#111] block">{v}</strong>
            <span className="text-xs text-[#888]">{l}</span>
          </div>
        ))}
      </div>
      <TripsSection />
    </div>
  );
};

// ─── TRIPS ────────────────────────────────────────────────────────────────────
const TripsSection: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useNotification();
  const [cancelledIds, setCancelledIds] = useState<Set<string>>(new Set());
  const [, forceRender] = useState(0);

  const realBookings = user ? getBookings(user.id) : [];
  const allListings: Listing[] = [...mockListings, ...getActiveListings()];

  type DisplayBooking = {
    id: string; listingId: string; checkIn: string; checkOut: string;
    guests: number; nights: number; total: number;
    status: string; bookingRef: string; isReal: boolean;
  };

  const display: DisplayBooking[] = [
    ...realBookings.map(b => ({ ...b, guests: b.guestCount, isReal: true })),
    ...mockBookings.map(b => ({
      id: b.id, listingId: b.listing.id, checkIn: b.checkIn, checkOut: b.checkOut,
      guests: b.guests, nights: b.nights, total: b.total,
      status: b.status, bookingRef: b.bookingRef, isReal: false,
    })),
  ];

  const handleCancel = (b: DisplayBooking) => {
    if (b.isReal) {
      cancelBooking(b.id);
      forceRender(n => n + 1);
    } else {
      setCancelledIds(prev => new Set([...prev, b.id]));
    }
    notify('Booking cancelled successfully', 'info');
  };

  const getStatus = (b: DisplayBooking) =>
    cancelledIds.has(b.id) ? 'cancelled' : b.status;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading text-lg font-bold text-[#111]">My Trips</h2>
        <button onClick={() => navigate('/search')} className="text-sm text-[#E8472A] font-medium">Explore more →</button>
      </div>
      {display.length === 0 ? (
        <div className="text-center py-16 text-[#888]">
          <Calendar size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No trips yet. <button onClick={() => navigate('/search')} className="text-[#E8472A] font-medium">Start exploring →</button></p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {display.map(b => {
            const listing = allListings.find(l => l.id === b.listingId) ?? mockListings[0];
            const status = getStatus(b);
            return (
              <div key={b.id} className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
                <div className="relative h-28">
                  <img src={listing.images[0]} alt="" className="w-full h-full object-cover" />
                  <span className={`absolute top-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-md ${statusCls[status] ?? statusCls.pending}`}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold text-[#111] mb-1">{listing.title}</h3>
                  <p className="text-xs text-[#888] mb-1">{fmtDate(b.checkIn)} – {fmtDate(b.checkOut)} · {b.guests} guest{b.guests > 1 ? 's' : ''}</p>
                  <p className="text-[10px] text-[#888] font-mono mb-2">{b.bookingRef}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#111]">${b.total}</span>
                    <div className="flex gap-2">
                      {status === 'confirmed' && (
                        <button
                          onClick={() => handleCancel(b)}
                          className="text-xs text-[#888] border border-[#E8E8E8] rounded-lg px-2.5 py-1 hover:border-[#E8472A] hover:text-[#E8472A] transition-colors"
                        >Cancel</button>
                      )}
                      {status === 'completed' && (
                        <button
                          onClick={() => navigate('/profile?section=reviews')}
                          className="text-xs text-[#E8472A] font-medium hover:underline"
                        >Leave review →</button>
                      )}
                      {status === 'cancelled' && (
                        <button onClick={() => navigate(`/listing/${b.listingId}`)} className="text-xs text-[#888] hover:underline">Book again</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── WISHLIST ─────────────────────────────────────────────────────────────────
const WishlistSection: React.FC = () => {
  const navigate = useNavigate();
  const { wishlistIds, toggle } = useWishlist();
  const { notify } = useNotification();
  const allListings: Listing[] = [...mockListings, ...getActiveListings()];
  const saved = allListings.filter(l => wishlistIds.includes(l.id));

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading text-lg font-bold text-[#111]">Saved Listings ({saved.length})</h2>
        <button onClick={() => navigate('/search')} className="text-sm text-[#E8472A] font-medium">Browse more →</button>
      </div>
      {saved.length === 0 ? (
        <div className="text-center py-16 text-[#888] border-2 border-dashed border-[#E8E8E8] rounded-xl">
          <Heart size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm mb-2">No saved listings yet.</p>
          <button onClick={() => navigate('/search')} className="text-sm text-[#E8472A] font-medium">Start exploring →</button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {saved.map(l => (
            <div key={l.id} className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden cursor-pointer hover:border-[#E8472A]/40 transition-colors">
              <div className="relative h-36" onClick={() => navigate(`/listing/${l.id}`)}>
                <img src={l.images[0]} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={e => { e.stopPropagation(); toggle(l.id); notify('Removed from wishlist', 'info'); }}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center hover:bg-white"
                >
                  <Heart size={13} className="fill-[#E8472A] text-[#E8472A]" />
                </button>
              </div>
              <div className="p-3" onClick={() => navigate(`/listing/${l.id}`)}>
                <h3 className="text-sm font-medium text-[#111] mb-0.5">{l.title}</h3>
                <p className="text-xs text-[#888] mb-1">{l.location.city}, {l.location.country}</p>
                <p className="text-sm font-semibold text-[#111]">${l.price}<span className="text-xs text-[#888] font-normal"> / night</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── MESSAGES ─────────────────────────────────────────────────────────────────
const MessagesSection: React.FC = () => {
  const { user } = useAuth();
  const [threads, setThreads] = useState<StoredThread[]>(() => getThreads());
  const [activeId, setActiveId] = useState<string>(() => getThreads()[0]?.id ?? '');
  const [msg, setMsg] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threads, activeId]);

  const getUserName = (userId: string) => {
    const all = [...mockUsers, ...(JSON.parse(localStorage.getItem('stayease_registered_users') ?? '[]') as typeof mockUsers)];
    return all.find(u => u.id === userId)?.name ?? userId.slice(0, 8);
  };

  const getInitials = (userId: string) =>
    getUserName(userId).split(' ').map(n => n[0]).join('').toUpperCase();

  const activeThread = threads.find(t => t.id === activeId);
  const allListings: Listing[] = [...mockListings, ...getActiveListings()];
  const getListingTitle = (id: string) => allListings.find(l => l.id === id)?.title ?? id;

  const handleSend = () => {
    if (!msg.trim() || !user || !activeId) return;
    const updated = sendMessage(activeId, user.id, msg.trim());
    setThreads(updated);
    setMsg('');
  };

  const myThreads = user ? threads.filter(t => t.participantIds.includes(user.id)) : threads;

  return (
    <div className="flex h-[600px] bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
      <div className="w-72 border-r border-[#E8E8E8] flex flex-col">
        <div className="p-4 border-b border-[#E8E8E8]">
          <h3 className="font-heading text-base font-bold text-[#111]">Messages</h3>
        </div>
        <div className="overflow-y-auto flex-1">
          {myThreads.length === 0 ? (
            <div className="p-4 text-xs text-[#888] text-center">No conversations yet</div>
          ) : myThreads.map(t => {
            const otherId = t.participantIds.find(id => id !== user?.id) ?? t.participantIds[0];
            const last = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`flex gap-2.5 items-start px-4 py-3 border-b border-[#E8E8E8] cursor-pointer text-left transition-colors w-full ${activeId === t.id ? 'bg-[#FEF0EE]' : 'hover:bg-[#F5F5F5]'}`}
              >
                <div className="w-10 h-10 rounded-full bg-[#E8472A] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {getInitials(otherId)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#111] mb-0.5">{getUserName(otherId)}</div>
                  <div className="text-xs text-[#888] truncate">{last?.content ?? getListingTitle(t.listingId)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {!activeThread ? (
          <div className="flex-1 flex items-center justify-center text-[#888] text-sm">Select a conversation</div>
        ) : (
          <>
            <div className="px-5 py-3.5 border-b border-[#E8E8E8] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#E8472A] flex items-center justify-center text-white text-xs font-bold">
                {getInitials(activeThread.participantIds.find(id => id !== user?.id) ?? activeThread.participantIds[0])}
              </div>
              <div>
                <div className="text-sm font-semibold text-[#111]">
                  {getUserName(activeThread.participantIds.find(id => id !== user?.id) ?? activeThread.participantIds[0])}
                </div>
                <div className="text-xs text-[#888]">{getListingTitle(activeThread.listingId)}</div>
              </div>
            </div>
            <div className="flex-1 p-5 flex flex-col gap-3 bg-[#F9F9F9] overflow-y-auto">
              {activeThread.messages.map(m => {
                const isMe = m.senderId === user?.id;
                return (
                  <div key={m.id} className={`max-w-[70%] ${isMe ? 'self-end' : 'self-start'}`}>
                    <div className={`px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${isMe ? 'bg-[#E8472A] text-white rounded-tr-none' : 'bg-white border border-[#E8E8E8] text-[#444] rounded-tl-none'}`}>
                      {m.content}
                    </div>
                    <div className={`text-[10px] text-[#888] mt-1 ${isMe ? 'text-right' : ''}`}>{m.createdAt}</div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-3.5 border-t border-[#E8E8E8] flex items-center gap-2.5 bg-white">
              <input
                value={msg}
                onChange={e => setMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Type a message..."
                className="flex-1 border border-[#E8E8E8] rounded-full px-4 py-2.5 text-sm outline-none focus:border-[#E8472A]"
              />
              <button onClick={handleSend} className="w-9 h-9 rounded-full bg-[#E8472A] flex items-center justify-center text-white hover:bg-[#C93D22] transition-colors">
                <Send size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ─── REVIEWS ──────────────────────────────────────────────────────────────────
const ReviewsSection: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();
  const allListings: Listing[] = [...mockListings, ...getActiveListings()];

  const completedBookings = [
    ...mockBookings.filter(b => b.status === 'completed').map(b => ({
      id: b.id, listingId: b.listing.id, checkIn: b.checkIn, checkOut: b.checkOut, nights: b.nights,
    })),
    ...(user ? getBookings(user.id).filter(b => b.status === 'completed').map(b => ({
      id: b.id, listingId: b.listingId, checkIn: b.checkIn, checkOut: b.checkOut, nights: b.nights,
    })) : []),
  ].filter(b => !hasReviewedBooking(user?.id ?? '', b.id));

  const [selectedBookingId, setSelectedBookingId] = useState(completedBookings[0]?.id ?? '');
  const [overall, setOverall] = useState(5);
  const [subs, setSubs] = useState({ cleanliness: 5, accuracy: 5, checkIn: 5, communication: 5, location: 5, value: 5 });
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const selectedBooking = completedBookings.find(b => b.id === selectedBookingId);
  const listing = allListings.find(l => l.id === selectedBooking?.listingId) ?? mockListings[0];

  const handleSubmit = () => {
    if (!user || !selectedBooking) return;
    if (comment.length < 10) { notify('Please write at least 10 characters', 'error'); return; }
    addReview({
      id: `r_${Date.now()}`,
      authorId: user.id,
      listingId: listing.id,
      bookingId: selectedBookingId,
      rating: overall,
      ...subs,
      comment,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    });
    notify('Review submitted! Thank you.');
    setSubmitted(true);
  };

  if (completedBookings.length === 0 || submitted) {
    return (
      <div className="text-center py-16 text-[#888]">
        <Star size={40} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm">{submitted ? 'Review submitted successfully!' : 'No pending reviews.'}</p>
        {submitted && <button onClick={() => setSubmitted(false)} className="mt-3 text-sm text-[#E8472A] font-medium">Write another →</button>}
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      {completedBookings.length > 1 && (
        <div className="mb-4">
          <label className="text-xs font-semibold text-[#888] uppercase tracking-wide block mb-2">Select booking to review</label>
          <select
            value={selectedBookingId}
            onChange={e => setSelectedBookingId(e.target.value)}
            className="border border-[#E8E8E8] rounded-lg px-3 py-2 text-sm w-full outline-none focus:border-[#E8472A]"
          >
            {completedBookings.map(b => {
              const l = allListings.find(l => l.id === b.listingId) ?? mockListings[0];
              return <option key={b.id} value={b.id}>{l.title} — {fmtDate(b.checkIn)}</option>;
            })}
          </select>
        </div>
      )}

      <div className="flex gap-3.5 bg-white border border-[#E8E8E8] rounded-xl p-4 mb-5">
        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0"><img src={listing.images[0]} alt="" className="w-full h-full object-cover" /></div>
        <div>
          <h3 className="text-sm font-semibold text-[#111] mb-1">{listing.title}</h3>
          <p className="text-xs text-[#888] mb-1">Hosted by {listing.host.name}</p>
          <p className="text-xs text-[#444]">📅 {fmtDate(selectedBooking?.checkIn ?? '')} – {fmtDate(selectedBooking?.checkOut ?? '')}</p>
        </div>
      </div>

      <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
        <h2 className="font-heading text-lg font-bold text-[#111] mb-1.5">How was your stay?</h2>
        <p className="text-sm text-[#888] mb-5">Your honest review helps future guests and rewards great hosts.</p>

        <div className="text-center mb-5 pb-5 border-b border-[#E8E8E8]">
          <label className="text-sm font-medium text-[#444] block mb-3">Overall rating</label>
          <div className="flex gap-2 justify-center">
            {[1,2,3,4,5].map(s => (
              <button key={s} onClick={() => setOverall(s)} className={`text-3xl transition-transform hover:scale-110 ${s <= overall ? '' : 'opacity-30'}`}>⭐</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5 pb-5 border-b border-[#E8E8E8]">
          {(Object.keys(subs) as Array<keyof typeof subs>).map(cat => (
            <div key={cat}>
              <label className="text-xs font-medium text-[#444] block mb-2 capitalize">{cat}</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(s => (
                  <button key={s} onClick={() => setSubs(p => ({ ...p, [cat]: s }))} className={`text-lg transition-transform hover:scale-110 ${s <= subs[cat] ? '' : 'opacity-30'}`}>⭐</button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={e => setComment(e.target.value.slice(0, 1000))}
          placeholder="Tell others about your experience... (minimum 10 characters)"
          className="w-full border border-[#E8E8E8] rounded-xl p-3.5 text-sm font-sans text-[#444] outline-none focus:border-[#E8472A] resize-none h-28 mb-1.5"
        />
        <div className="text-right text-xs text-[#888] mb-4">{comment.length} / 1,000 characters</div>

        <div className="flex gap-2.5">
          <Button variant="primary" fullWidth onClick={handleSubmit}>Submit review</Button>
          <Button variant="outline" fullWidth onClick={() => setSubmitted(true)}>Skip for now</Button>
        </div>
      </div>
    </div>
  );
};

// ─── PROFILE EDIT ─────────────────────────────────────────────────────────────
const ProfileEditSection: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { notify } = useNotification();
  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  const handleSave = () => {
    if (!user) return;
    updateProfile({ name, bio, email });
    notify('Profile updated successfully!');
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-heading text-xl font-bold text-[#111] mb-5">Edit Profile</h2>
      <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#E8E8E8]">
          <div className="w-20 h-20 rounded-full bg-[#E8472A] flex items-center justify-center text-white text-2xl font-bold">
            {name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="text-sm font-medium text-[#111] mb-1">Profile photo</p>
            <button className="text-xs text-[#E8472A] font-medium border border-[#E8472A] rounded-lg px-3 py-1.5 hover:bg-[#FEF0EE] transition-colors">
              Upload photo
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Input label="DISPLAY NAME" value={name} onChange={e => setName(e.target.value)} />
          <Input label="EMAIL ADDRESS" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <div>
            <label className="text-[11px] font-semibold text-[#222] tracking-wide uppercase block mb-1">BIO</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value.slice(0, 300))}
              placeholder="Tell other members about yourself..."
              className="w-full border border-[#E8E8E8] rounded-lg p-3 text-sm font-sans text-[#444] outline-none focus:border-[#E8472A] resize-none h-24"
            />
            <div className="text-right text-xs text-[#888]">{bio.length}/300</div>
          </div>
        </div>
        <Button variant="primary" className="mt-4" onClick={handleSave}>Save changes</Button>
      </div>
    </div>
  );
};

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const [section, setSection] = useState('trips');
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <Navbar />
      <div className="flex flex-1">
        <ProfileSidebar active={section} onSelect={setSection} />
        <div className="flex-1 p-6 overflow-y-auto">
          {section === 'trips'     && <TripsSection />}
          {section === 'dashboard' && <DashboardSection />}
          {section === 'wishlist'  && <WishlistSection />}
          {section === 'messages'  && <MessagesSection />}
          {section === 'reviews'   && <ReviewsSection />}
          {section === 'profile'   && <ProfileEditSection />}
          {section === 'payments'  && (
            <div className="max-w-lg">
              <h2 className="font-heading text-xl font-bold text-[#111] mb-4">Payment Methods</h2>
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 text-center text-[#888] text-sm">
                <CreditCard size={40} className="mx-auto mb-3 opacity-30" />
                <p>Payment method management coming soon.</p>
                <p className="text-xs mt-1">Your transactions are secured with PCI-DSS compliance.</p>
              </div>
            </div>
          )}
          {section === 'settings' && (
            <div className="max-w-lg">
              <h2 className="font-heading text-xl font-bold text-[#111] mb-4">Settings</h2>
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 text-center text-[#888] text-sm">
                <Settings size={40} className="mx-auto mb-3 opacity-30" />
                <p>Notification and privacy settings coming soon.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── MESSAGES PAGE ────────────────────────────────────────────────────────────
export const MessagesPage: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
    <Navbar />
    <div className="flex-1 flex max-w-6xl w-full mx-auto px-6 py-6">
      <MessagesSection />
    </div>
  </div>
);

// ─── HOST DASHBOARD ───────────────────────────────────────────────────────────
export const HostDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const allListings: Listing[] = [...mockListings, ...getActiveListings()];
  const myListings = user ? getHostListings(user.id) : [];
  const allBookings = getBookings();
  const myListingIds = new Set(myListings.map(l => l.id));
  const myBookings = allBookings.filter(b => myListingIds.has(b.listingId));
  const totalEarnings = myBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.total, 0);

  const displayBookings = myBookings.length > 0 ? myBookings : mockBookings.map(b => ({
    id: b.id, userId: 'u1', listingId: b.listing.id, checkIn: b.checkIn, checkOut: b.checkOut,
    guestCount: b.guests, nights: b.nights, pricePerNight: b.pricePerNight,
    cleaningFee: b.cleaningFee, serviceFee: b.serviceFee, taxes: b.taxes,
    total: b.total, bookingRef: b.bookingRef,
    status: b.status as StoredBooking['status'],
    createdAt: b.createdAt,
  }));

  // ── Sidebar item click handler ──
  const handleNav = (id: string) => {
    if (id === 'logout')   { logout(); navigate('/login'); }
    else if (id === 'messages') { navigate('/messages'); }
    else if (id === 'add')      { navigate('/host/create-listing'); }
    else if (id === 'profile')  { navigate('/profile'); }
    else setActiveTab(id);
  };

  // ── Sidebar button ──
  const SideBtn = ({ id, label, icon, badge, arrow }: {
    id: string; label: string; icon: React.ReactNode; badge?: number; arrow?: boolean;
  }) => {
    const isActive = activeTab === id;
    return (
      <button
        onClick={() => handleNav(id)}
        style={{ borderLeft: `3px solid ${isActive ? '#E8472A' : 'transparent'}` }}
        className={`w-full flex items-center gap-3 px-5 py-3 text-sm font-medium transition-all ${
          isActive ? 'bg-[#FDECEA] text-[#E8472A]' : 'text-[#666] hover:bg-[#FDF0EE] hover:text-[#E8472A]'
        }`}
      >
        <span className={isActive ? 'text-[#E8472A]' : 'text-[#AAA]'}>{icon}</span>
        <span className="flex-1 text-left">{label}</span>
        {badge != null && (
          <span className="bg-[#22C55E] text-white text-[10px] font-bold w-[22px] h-[22px] rounded-full flex items-center justify-center">{badge}</span>
        )}
        {arrow && <ChevronRight size={13} className="text-[#CCC]" />}
      </button>
    );
  };

  // ── Status badge ──
  const StatusBadge = ({ status }: { status: string }) => {
    const cfg: Record<string, [string, string]> = {
      approved:  ['#22C55E', 'Approved'],
      confirmed: ['#22C55E', 'Approved'],
      completed: ['#22C55E', 'Approved'],
      pending:   ['#F59E0B', 'Pending'],
      cancelled: ['#E8472A', 'Canceled'],
    };
    const [color, label] = cfg[status] ?? ['#F59E0B', 'Pending'];
    return (
      <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color }}>
        <span className="w-2 h-2 rounded-full inline-block flex-shrink-0" style={{ background: color }} />
        {label}
      </span>
    );
  };

  // ── SVG area chart ──
  const chartData = [5, 20, 16, 30, 45, 52, 64, 92, 70, 65, 74, 60, 6];
  const CW = 840, CH = 190, padTop = 10, padBot = 28;
  const maxV = Math.max(...chartData);
  const cPts = chartData.map((v, i) => ({
    x: (i / (chartData.length - 1)) * CW,
    y: padTop + (1 - v / maxV) * (CH - padTop - padBot),
  }));
  const linePath = cPts.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x},${pt.y}`;
    const prev = cPts[i - 1];
    const cx1 = prev.x + (pt.x - prev.x) * 0.45;
    const cx2 = prev.x + (pt.x - prev.x) * 0.55;
    return `${acc} C ${cx1},${prev.y} ${cx2},${pt.y} ${pt.x},${pt.y}`;
  }, '');
  const areaPath = `${linePath} L ${CW},${CH - padBot} L 0,${CH - padBot} Z`;

  // ── Table data ──
  const tableRows = [
    { sl: '01', avatar: 'https://i.pravatar.cc/36?img=11', name: 'Ethan Blackwood',    date: '18 Dec 2023', payment: 'Paypal',   status: 'approved'  },
    { sl: '02', avatar: 'https://i.pravatar.cc/36?img=12', name: 'Alexander Kaminski', date: '15 Dec 2023', payment: 'Payoneer', status: 'pending'   },
    { sl: '03', avatar: 'https://i.pravatar.cc/36?img=13', name: 'Pranoti Deshpande',  date: '15 Nov 2023', payment: 'Payoneer', status: 'approved'  },
    { sl: '04', avatar: 'https://i.pravatar.cc/36?img=14', name: 'Pranoti Deshpande',  date: '15 Nov 2023', payment: 'Payoneer', status: 'approved'  },
    { sl: '05', avatar: 'https://i.pravatar.cc/36?img=15', name: 'Gabriel Nort',       date: '10 Jul 2023', payment: 'Swift',    status: 'cancelled' },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FDF4F2' }}>
      <Navbar />

      <div className="flex flex-1 overflow-hidden">

        {/* ═══ SIDEBAR ═══ */}
        <aside className="w-64 flex-shrink-0 overflow-y-auto" style={{ background: '#FEF0EC', borderRight: '1px solid #F0E0DD' }}>
          <div className="pt-6 pb-1 px-6">
            <span className="text-[10px] tracking-widest font-bold uppercase" style={{ color: '#C9A8A2' }}>Main Menu</span>
          </div>
          <SideBtn id="dashboard" label="Dashboard"   icon={<LayoutDashboard size={17} />} />
          <SideBtn id="add"       label="Add listing"  icon={<Plus size={17} />} />
          <SideBtn id="wallet"    label="Wallet"       icon={<CreditCard size={17} />} />
          <SideBtn id="messages"  label="Message"      icon={<MessageSquare size={17} />} badge={2} />

          <div className="pt-5 pb-1 px-6">
            <span className="text-[10px] tracking-widest font-bold uppercase" style={{ color: '#C9A8A2' }}>Listing</span>
          </div>
          <SideBtn id="listings"   label="My Listing"       icon={<List size={17} />}         arrow />
          <SideBtn id="reviews"    label="Reviews"          icon={<Star size={17} />} />
          <SideBtn id="bookings"   label="Bookings"         icon={<Bookmark size={17} />} />
          <SideBtn id="bookmark"   label="Bookmark"         icon={<Heart size={17} />} />
          <SideBtn id="multilevel" label="Multi Level Menu" icon={<List size={17} />}         arrow />

          <div className="pt-5 pb-1 px-6">
            <span className="text-[10px] tracking-widest font-bold uppercase" style={{ color: '#C9A8A2' }}>Account</span>
          </div>
          <SideBtn id="profile"  label="Edit Profile" icon={<User size={17} />} />
          <SideBtn id="settings" label="Setting"      icon={<Settings size={17} />} />
          <SideBtn id="support"  label="Support"      icon={<Headphones size={17} />} />
          <SideBtn id="logout"   label="Logout"       icon={<LogOut size={17} />} />
        </aside>

        {/* ═══ MAIN CONTENT ═══ */}
        <main className="flex-1 overflow-y-auto px-7 py-6">

          {activeTab === 'dashboard' && (
            <>
              {/* ── 4 Small Stat Cards ── */}
              <div className="grid grid-cols-4 gap-4 mb-5">

                {/* Times Bookmarked */}
                <div className="bg-white rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-medium mb-3" style={{ color: '#AAA' }}>Times Bookmarked</p>
                  <div className="flex items-end justify-between">
                    <strong className="font-heading text-3xl font-bold text-[#111]">{allBookings.length || '2:45'}</strong>
                    <svg width="64" height="40" viewBox="0 0 64 40">
                      <polyline points="0,30 10,22 20,28 30,14 40,20 50,8 64,14" fill="none" stroke="#E8472A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="0" y1="37" x2="64" y2="37" stroke="#E8472A" strokeWidth="1.5" opacity="0.2"/>
                      <circle cx="64" cy="14" r="3.5" fill="#E8472A"/>
                    </svg>
                  </div>
                </div>

                {/* Progress */}
                <div className="bg-white rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-medium mb-3" style={{ color: '#AAA' }}>Progress</p>
                  <div className="flex items-end justify-between">
                    <strong className="font-heading text-3xl font-bold text-[#111]">70%</strong>
                    <svg width="48" height="48" viewBox="0 0 48 48">
                      <circle cx="24" cy="24" r="18" fill="none" stroke="#F0E0DD" strokeWidth="5"/>
                      <circle cx="24" cy="24" r="18" fill="none" stroke="#E8472A" strokeWidth="5"
                        strokeDasharray="79.17 113.1" strokeLinecap="round"
                        transform="rotate(-90 24 24)"/>
                    </svg>
                  </div>
                </div>

                {/* Revenue */}
                <div className="bg-white rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-medium mb-3" style={{ color: '#AAA' }}>Revenue</p>
                  <div className="flex items-end justify-between">
                    <strong className="font-heading text-3xl font-bold text-[#111]">${totalEarnings > 0 ? totalEarnings : 100}</strong>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#E8472A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <ellipse cx="12" cy="17" rx="8" ry="2.5"/>
                      <path d="M4 17v-3M20 17v-3"/>
                      <ellipse cx="12" cy="14" rx="8" ry="2.5"/>
                      <line x1="12" y1="7" x2="12" y2="2"/>
                      <polyline points="9,5 12,2 15,5"/>
                    </svg>
                  </div>
                </div>

                {/* Time Spent */}
                <div className="bg-white rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-medium mb-3" style={{ color: '#AAA' }}>Time-Spent</p>
                  <div className="flex items-end justify-between">
                    <strong className="font-heading text-3xl font-bold text-[#111]">2:45</strong>
                    <svg width="64" height="40" viewBox="0 0 64 40">
                      <polyline points="0,30 10,22 20,28 30,14 40,20 50,8 64,14" fill="none" stroke="#E8472A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="0" y1="37" x2="64" y2="37" stroke="#E8472A" strokeWidth="1.5" opacity="0.2"/>
                      <circle cx="64" cy="14" r="3.5" fill="#E8472A"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* ── 3 Big Stat Cards ── */}
              <div className="bg-white rounded-2xl shadow-sm mb-5 grid grid-cols-3 divide-x divide-[#F5EEEC]">
                {/* Total Income */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-base font-semibold text-[#555]">Total Income</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7,7 17,7 17,17"/></svg>
                  </div>
                  <div className="mb-2 flex items-baseline gap-1.5">
                    <span className="font-heading text-4xl font-bold text-[#111]">${(totalEarnings || 5899).toLocaleString()}</span>
                    <span className="text-sm text-[#AAA]">(USD)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-bold text-[#22C55E]">20.9%</span>
                    <span className="text-[#999]">+18.4k this week</span>
                  </div>
                </div>
                {/* Visitors */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-base font-semibold text-[#555]">Visitors</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7,7 17,7 17,17"/></svg>
                  </div>
                  <div className="mb-2">
                    <span className="font-heading text-4xl font-bold text-[#111]">780,192</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-bold text-[#22C55E]">20%</span>
                    <span className="text-[#999]">+3.5k this week</span>
                  </div>
                </div>
                {/* Total Orders */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-base font-semibold text-[#555]">Total Orders</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E8472A" strokeWidth="2.5" strokeLinecap="round"><line x1="7" y1="7" x2="17" y2="17"/><polyline points="17,7 17,17 7,17"/></svg>
                  </div>
                  <div className="mb-2">
                    <span className="font-heading text-4xl font-bold text-[#111]">796,542</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-bold text-[#E8472A]">9.01%</span>
                    <span className="text-[#999]">decrease compared to last week</span>
                  </div>
                </div>
              </div>

              {/* ── Statistics Area Chart ── */}
              <div className="bg-white rounded-2xl px-6 pt-6 pb-3 mb-5 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-1.5 h-6 rounded-full bg-[#E8472A]" />
                  <h3 className="text-lg font-bold text-[#111]">Statistics</h3>
                </div>
                <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full" style={{ height: 220 }}>
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#E8472A" stopOpacity="0.9"/>
                      <stop offset="55%"  stopColor="#FF9B6A" stopOpacity="0.35"/>
                      <stop offset="100%" stopColor="#FFF5F0" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75].map(f => (
                    <line key={f}
                      x1="0" y1={padTop + f * (CH - padTop - padBot)}
                      x2={CW} y2={padTop + f * (CH - padTop - padBot)}
                      stroke="#F0E8E5" strokeWidth="1"/>
                  ))}
                  <path d={areaPath} fill="url(#chartGrad)"/>
                  <path d={linePath} fill="none" stroke="#E8472A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  {chartData.map((_, i) => (
                    <text key={i}
                      x={(i / (chartData.length - 1)) * CW}
                      y={CH - 6}
                      textAnchor="middle" fontSize="14" fill="#BBB">{i + 1}</text>
                  ))}
                </svg>
              </div>

              {/* ── Recent Booking Table ── */}
              <div className="bg-white rounded-2xl px-6 pt-6 pb-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-1.5 h-6 rounded-full bg-[#E8472A]" />
                  <h3 className="text-lg font-bold text-[#111]">Recent Booking</h3>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm text-[#666]">
                    Show
                    <select className="border border-[#E8E8E8] rounded-lg px-2.5 py-1 text-sm outline-none focus:border-[#E8472A]">
                      <option>10</option>
                    </select>
                    entries
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#666]">
                    Search:
                    <input className="border border-[#E8E8E8] rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[#E8472A]" />
                  </div>
                </div>

                <table className="w-full">
                  <thead>
                    <tr style={{ background: '#FDF4F2' }}>
                      {['SL','LOGO','NAME','BOOKING DATE','PAYMENT TYPE','STATUS','VIEW BOOKING'].map(h => (
                        <th key={h} className="text-left px-4 py-3.5 text-xs font-bold tracking-wider" style={{ color: '#999' }}>
                          {h}{h !== 'LOGO' && <span className="ml-1 text-[#CCC]">↕</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row, i) => (
                      <tr key={i} className="border-t hover:bg-[#FFF8F6] transition-colors" style={{ borderColor: '#F5EEEC' }}>
                        <td className="px-4 py-4 font-bold text-base text-[#111]">{row.sl}</td>
                        <td className="px-4 py-4">
                          <img src={row.avatar} alt={row.name} className="w-10 h-10 rounded-full object-cover"/>
                        </td>
                        <td className="px-4 py-4 text-base font-medium text-[#333]">{row.name}</td>
                        <td className="px-4 py-4 text-base text-[#666]">{row.date}</td>
                        <td className="px-4 py-4 text-base text-[#666]">{row.payment}</td>
                        <td className="px-4 py-4"><StatusBadge status={row.status}/></td>
                        <td className="px-4 py-4">
                          <button className="flex items-center gap-2 bg-[#E8472A] hover:bg-[#C93D22] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
                            <Eye size={14}/> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex items-center justify-between mt-5 pt-4" style={{ borderTop: '1px solid #F0E8E5' }}>
                  <span className="text-sm text-[#999]">Showing 1 to {tableRows.length} of {tableRows.length} entries</span>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E8E8E8] text-[#888] hover:border-[#E8472A] hover:text-[#E8472A]">‹</button>
                    <button className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#E8472A] text-white font-bold text-sm">1</button>
                    <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E8E8E8] text-[#888] hover:border-[#E8472A] hover:text-[#E8472A]">›</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'listings' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-heading text-xl font-bold text-[#111]">My Listings ({myListings.length})</h2>
                <Button variant="primary" size="sm" onClick={() => navigate('/host/create-listing')}><Plus size={13} /> Add listing</Button>
              </div>
              {myListings.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-[#E8E8E8] rounded-2xl text-[#888] bg-white">
                  <Building2 size={40} className="mx-auto mb-3 opacity-30"/>
                  <p className="text-sm mb-2">No listings yet.</p>
                  <button onClick={() => navigate('/host/create-listing')} className="text-sm text-[#E8472A] font-medium">Create your first listing →</button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {myListings.map(l => (
                    <div key={l.id} className="bg-white rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-shadow" onClick={() => navigate(`/listing/${l.id}`)}>
                      <div className="h-36 overflow-hidden"><img src={l.images[0]} alt="" className="w-full h-full object-cover"/></div>
                      <div className="p-4">
                        <h3 className="text-sm font-semibold text-[#111] mb-1">{l.title}</h3>
                        <p className="text-xs text-[#888]">{l.location.city} · ${l.price}/night</p>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold mt-2 inline-block ${l.status === 'active' ? 'bg-[#E1F5EE] text-[#0F6E56]' : 'bg-[#F5F5F5] text-[#888]'}`}>
                          {l.status === 'active' ? '● Live' : '○ Draft'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-1.5 h-6 rounded-full bg-[#E8472A]"/>
                <h2 className="text-xl font-bold text-[#111]">All Bookings</h2>
              </div>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr style={{ background: '#FDF4F2' }}>
                      {['Listing','Check-in','Check-out','Guests','Amount','Status'].map(h => (
                        <th key={h} className="text-left px-4 py-3.5 text-xs font-bold tracking-wider" style={{ color: '#999' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayBookings.map(b => {
                      const listing = allListings.find(l => l.id === b.listingId) ?? mockListings[0];
                      return (
                        <tr key={b.id} className="border-t hover:bg-[#FFF8F6] transition-colors" style={{ borderColor: '#F5EEEC' }}>
                          <td className="px-4 py-3.5 text-sm font-medium text-[#333]">{listing.title}</td>
                          <td className="px-4 py-3.5 text-sm text-[#666]">{fmtDate(b.checkIn)}</td>
                          <td className="px-4 py-3.5 text-sm text-[#666]">{fmtDate(b.checkOut)}</td>
                          <td className="px-4 py-3.5 text-sm text-[#666]">{b.guestCount}</td>
                          <td className="px-4 py-3.5 text-sm font-semibold text-[#111]">${b.total}</td>
                          <td className="px-4 py-3.5"><StatusBadge status={b.status}/></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(activeTab === 'reviews' || activeTab === 'bookmark' || activeTab === 'wallet' || activeTab === 'multilevel' || activeTab === 'support' || activeTab === 'settings') && (
            <div className="flex flex-col items-center justify-center py-24 text-[#AAA]">
              <Star size={40} className="mb-4 opacity-30"/>
              <p className="text-base font-medium capitalize">{activeTab} — coming soon</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

// ─── CREATE LISTING WIZARD ────────────────────────────────────────────────────

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Apartment',    icon: <Building2 size={28} /> },
  { id: 'house',     label: 'Entire Home',  icon: <Home size={28} /> },
  { id: 'villa',     label: 'Villa',        icon: <Waves size={28} /> },
  { id: 'cabin',     label: 'Cabin',        icon: <TreePine size={28} /> },
  { id: 'beachfront',label: 'Beachfront',   icon: <Waves size={28} /> },
  { id: 'eco',       label: 'Eco Lodge',    icon: <Leaf size={28} /> },
];

const AMENITY_OPTIONS = [
  { id: 'WiFi',         icon: <Wifi size={16} />,          label: 'WiFi' },
  { id: 'Pool',         icon: <WavesLadder size={16} />,   label: 'Pool' },
  { id: 'Parking',      icon: <Car size={16} />,           label: 'Parking' },
  { id: 'Kitchen',      icon: <UtensilsCrossed size={16} />, label: 'Kitchen' },
  { id: 'AC',           icon: <Wind size={16} />,          label: 'Air Conditioning' },
  { id: 'Pet friendly', icon: <PawPrint size={16} />,      label: 'Pet Friendly' },
  { id: 'Gym',          icon: <Dumbbell size={16} />,      label: 'Gym' },
  { id: 'Washer',       icon: <WashingMachine size={16} />, label: 'Washer' },
  { id: 'Smart TV',     icon: <Tv size={16} />,            label: 'Smart TV' },
  { id: 'Coffee machine', icon: <Coffee size={16} />,      label: 'Coffee Machine' },
  { id: 'Fireplace',    icon: <Flame size={16} />,         label: 'Fireplace' },
];

const PLACEHOLDER_IMAGES: Record<string, string[]> = {
  apartment:  ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800','https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'],
  house:      ['https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800','https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'],
  villa:      ['https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800','https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800'],
  cabin:      ['https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'],
  beachfront: ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'],
  eco:        ['https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'],
};

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useNotification();
  const [step, setStep] = useState(1);
  const steps = ['Type', 'Location', 'Details', 'Pricing', 'Publish'];

  // Form state
  const [propertyType, setPropertyType] = useState('apartment');
  const [address, setAddress]     = useState('');
  const [city, setCity]           = useState('');
  const [country, setCountry]     = useState('France');
  const [title, setTitle]         = useState('');
  const [description, setDesc]    = useState('');
  const [bedrooms, setBedrooms]   = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [maxGuests, setMaxGuests] = useState(2);
  const [amenities, setAmenities] = useState<string[]>(['WiFi', 'Kitchen']);
  const [price, setPrice]         = useState('');
  const [cleaningFee, setCleaningFee] = useState('');
  const [instantBook, setInstantBook] = useState(true);
  const [cancelPolicy, setCancelPolicy] = useState('Flexible');

  const toggleAmenity = (id: string) =>
    setAmenities(p => p.includes(id) ? p.filter(a => a !== id) : [...p, id]);

  const canAdvance = (): boolean => {
    if (step === 1) return !!propertyType;
    if (step === 2) return !!(address && city && country);
    if (step === 3) return !!(title && description && title.length >= 5);
    if (step === 4) return !!(price && +price > 0);
    return true;
  };

  const handlePublish = () => {
    if (!user) { navigate('/login'); return; }
    const listing: StoredListing = {
      id: `l_${Date.now()}`,
      title,
      description,
      type: propertyType as Listing['type'],
      host: user,
      location: {
        address, city, country,
        lat: 0, lng: 0,
        distanceFromCenter: '1.0 km',
      },
      images: PLACEHOLDER_IMAGES[propertyType] ?? PLACEHOLDER_IMAGES.apartment,
      price: +price,
      rating: 5.0,
      reviewCount: 0,
      amenities,
      maxGuests,
      bedrooms,
      bathrooms,
      isInstantBook: instantBook,
      isSuperhost: user.isSuperhost ?? false,
      isNew: true,
      isVerified: false,
      tags: [city, propertyType],
      status: 'active',
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    addHostListing(listing);
    notify('Listing published! It\'s now live in search.');
    navigate('/host/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <nav className="bg-white border-b border-[#E8E8E8] flex items-center justify-between px-7 py-3.5">
        <span className="font-heading font-bold text-xl text-[#111]">Stay<em className="text-[#E8472A] not-italic">Ease.</em></span>
        <span className="text-sm text-[#888]">Step {step} of {steps.length} — {steps[step-1]}</span>
        <button onClick={() => navigate('/host/dashboard')} className="text-[#888] hover:text-[#E8472A]"><X size={20} /></button>
      </nav>

      <div className="max-w-2xl mx-auto w-full px-6 py-8">
        {/* Progress */}
        <div className="flex items-center mb-8">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${i+1 < step ? 'bg-[#E8472A] text-white' : i+1 === step ? 'bg-[#111] text-white' : 'bg-[#F5F5F5] text-[#888]'}`}>
                  {i+1 < step ? <Check size={13} /> : i+1}
                </div>
                <span className={`text-xs ${i+1 === step ? 'text-[#111] font-medium' : 'text-[#888]'}`}>{s}</span>
              </div>
              {i < steps.length - 1 && <div className="flex-1 h-px bg-[#E8E8E8] mx-3" />}
            </React.Fragment>
          ))}
        </div>

        {/* STEP 1: Property type */}
        {step === 1 && (
          <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
            <h3 className="font-heading text-lg font-bold text-[#111] mb-2">What type of property is it?</h3>
            <p className="text-sm text-[#888] mb-5">Select the category that best describes your space.</p>
            <div className="grid grid-cols-3 gap-3">
              {PROPERTY_TYPES.map(pt => (
                <button
                  key={pt.id}
                  onClick={() => setPropertyType(pt.id)}
                  className={`flex flex-col items-center gap-2.5 p-4 border-2 rounded-xl transition-colors ${propertyType === pt.id ? 'border-[#E8472A] bg-[#FEF0EE] text-[#E8472A]' : 'border-[#E8E8E8] text-[#444] hover:border-[#E8472A]/40'}`}
                >
                  {pt.icon}
                  <span className="text-sm font-medium">{pt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Location */}
        {step === 2 && (
          <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
            <h3 className="font-heading text-lg font-bold text-[#111] mb-2">Where is your property?</h3>
            <p className="text-sm text-[#888] mb-5">Guests will see the approximate location until they book.</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Input label="FULL ADDRESS" placeholder="123 Rue de Rivoli" value={address} onChange={e => setAddress(e.target.value)} /></div>
              <Input label="CITY" placeholder="Paris" value={city} onChange={e => setCity(e.target.value)} />
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-[#222] tracking-wide uppercase">COUNTRY</label>
                <select value={country} onChange={e => setCountry(e.target.value)} className="border border-[#E8E8E8] rounded-lg px-3 py-2.5 text-sm font-sans text-[#444] outline-none focus:border-[#E8472A]">
                  {['France','UK','Rwanda','USA','Indonesia','Switzerland','Japan','Australia','Canada','Germany'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Details */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
              <h3 className="font-heading text-base font-bold text-[#111] mb-4">Tell us about the space</h3>
              <div className="mb-3"><Input label="LISTING TITLE" placeholder="e.g. Bright Loft in the Heart of Le Marais" value={title} onChange={e => setTitle(e.target.value)} /></div>
              <div>
                <label className="text-[11px] font-semibold text-[#222] tracking-wide uppercase block mb-1">DESCRIPTION</label>
                <textarea value={description} onChange={e => setDesc(e.target.value)} placeholder="Describe your space — what makes it special, nearby attractions, house rules..." className="w-full border border-[#E8E8E8] rounded-lg p-3 text-sm font-sans text-[#444] outline-none focus:border-[#E8472A] resize-none h-28" />
              </div>
              {[['Bedrooms', bedrooms, setBedrooms, 1, 20], ['Bathrooms', bathrooms, setBathrooms, 1, 10], ['Max guests', maxGuests, setMaxGuests, 1, 30]].map(([lbl, val, setter, min, max]) => (
                <div key={lbl as string} className="flex items-center justify-between py-3 border-b border-[#E8E8E8] last:border-0">
                  <span className="text-sm text-[#444]">{lbl as string}</span>
                  <div className="flex items-center gap-3">
                    <button onClick={() => (setter as React.Dispatch<React.SetStateAction<number>>)(v => Math.max(min as number, v - 1))} className="w-7 h-7 rounded-full border border-[#E8E8E8] flex items-center justify-center hover:border-[#E8472A] hover:text-[#E8472A]">−</button>
                    <span className="text-sm font-medium w-4 text-center">{val as number}</span>
                    <button onClick={() => (setter as React.Dispatch<React.SetStateAction<number>>)(v => Math.min(max as number, v + 1))} className="w-7 h-7 rounded-full border border-[#E8E8E8] flex items-center justify-center hover:border-[#E8472A] hover:text-[#E8472A]">+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
              <h3 className="font-heading text-base font-bold text-[#111] mb-4">Amenities</h3>
              <div className="grid grid-cols-3 gap-2">
                {AMENITY_OPTIONS.map(a => (
                  <button key={a.id} onClick={() => toggleAmenity(a.id)} className={`flex items-center gap-2 p-2.5 border rounded-lg text-sm transition-colors ${amenities.includes(a.id) ? 'border-[#E8472A] bg-[#FEF0EE] text-[#E8472A]' : 'border-[#E8E8E8] text-[#444] hover:border-[#E8472A]/40'}`}>
                    {a.icon} {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Pricing */}
        {step === 4 && (
          <div className="bg-white border border-[#E8E8E8] rounded-xl p-6">
            <h3 className="font-heading text-lg font-bold text-[#111] mb-2">Set your pricing</h3>
            <p className="text-sm text-[#888] mb-5">You can adjust this anytime from your host dashboard.</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div>
                <label className="text-[11px] font-semibold text-[#222] tracking-wide uppercase block mb-1">NIGHTLY PRICE (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]">$</span>
                  <input value={price} onChange={e => setPrice(e.target.value)} type="number" min="1" placeholder="0" className="w-full border border-[#E8E8E8] rounded-lg pl-7 pr-3 py-2.5 text-sm outline-none focus:border-[#E8472A]" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#222] tracking-wide uppercase block mb-1">CLEANING FEE (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]">$</span>
                  <input value={cleaningFee} onChange={e => setCleaningFee(e.target.value)} type="number" min="0" placeholder="0" className="w-full border border-[#E8E8E8] rounded-lg pl-7 pr-3 py-2.5 text-sm outline-none focus:border-[#E8472A]" />
                </div>
              </div>
            </div>
            <div className="mb-5">
              <h4 className="text-sm font-semibold text-[#111] mb-3">Booking type</h4>
              {[{val:true,label:'Instant Book',desc:'Guests can book without your approval.'},{val:false,label:'Request to Book',desc:'Review each booking request before accepting.'}].map(opt => (
                <button key={String(opt.val)} onClick={() => setInstantBook(opt.val)} className={`w-full flex items-start gap-3 p-4 border rounded-xl mb-2 text-left transition-colors ${instantBook === opt.val ? 'border-[#E8472A] bg-[#FEF0EE]' : 'border-[#E8E8E8] hover:bg-[#F9F9F9]'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${instantBook === opt.val ? 'border-[#E8472A] bg-[#E8472A]' : 'border-[#E8E8E8]'}`}>
                    {instantBook === opt.val && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <div><h5 className="text-sm font-medium text-[#111] mb-0.5">{opt.label}</h5><p className="text-xs text-[#888]">{opt.desc}</p></div>
                </button>
              ))}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#111] mb-3">Cancellation policy</h4>
              {['Flexible','Moderate','Strict'].map(p => (
                <button key={p} onClick={() => setCancelPolicy(p)} className={`w-full flex items-center gap-3 p-3.5 border rounded-xl mb-2 text-left transition-colors ${cancelPolicy === p ? 'border-[#E8472A] bg-[#FEF0EE]' : 'border-[#E8E8E8] hover:bg-[#F9F9F9]'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${cancelPolicy === p ? 'border-[#E8472A] bg-[#E8472A]' : 'border-[#E8E8E8]'}`}>
                    {cancelPolicy === p && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-sm font-medium text-[#111]">{p}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: Preview & Publish */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
              <img src={PLACEHOLDER_IMAGES[propertyType]?.[0] ?? PLACEHOLDER_IMAGES.apartment[0]} alt="" className="w-full h-48 object-cover" />
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-heading text-lg font-bold text-[#111]">{title || 'Your listing title'}</h3>
                  <span className="text-lg font-bold text-[#E8472A]">${price || '0'}<span className="text-sm text-[#888] font-normal">/night</span></span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#888] mb-3">
                  <span className="flex items-center gap-1"><MapPin size={11} /> {city || 'City'}, {country}</span>
                  <span>{bedrooms} bed · {bathrooms} bath · {maxGuests} guests</span>
                  <span className="capitalize">{propertyType}</span>
                </div>
                <p className="text-sm text-[#888] line-clamp-3">{description || 'Your listing description will appear here...'}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {amenities.slice(0, 5).map(a => (
                    <span key={a} className="text-[10px] bg-[#F5F5F5] text-[#888] px-2 py-0.5 rounded-full">✓ {a}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-[#E1F5EE] border border-[#0F6E56]/20 rounded-xl p-4 text-sm text-[#085041]">
              <strong className="block mb-1">✓ Ready to publish</strong>
              Your listing will be live in search immediately after publishing.
              {!user?.isVerified && <span className="block mt-1 text-[#633806]">⚠ Complete ID verification to build trust with guests.</span>}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={() => step > 1 ? setStep(step - 1) : navigate('/host/dashboard')}>← {step > 1 ? 'Back' : 'Exit'}</Button>
          {step < steps.length ? (
            <Button variant="primary" onClick={() => canAdvance() && setStep(step + 1)} className={!canAdvance() ? 'opacity-50 cursor-not-allowed' : ''}>
              Continue →
            </Button>
          ) : (
            <Button variant="primary" onClick={handlePublish}>🚀 Publish listing</Button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── KYC PAGE ─────────────────────────────────────────────────────────────────
export const KYCPage: React.FC = () => {
  const [kycStep, setKycStep] = useState(1);
  const [docType, setDocType] = useState('passport');
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { updateProfile } = useAuth();
  const steps = ['Select ID', 'Upload', 'Selfie', 'Review'];

  const handleComplete = () => {
    updateProfile({ isVerified: true });
    notify('Identity verified successfully! ✓');
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <nav className="bg-white border-b border-[#E8E8E8] flex items-center justify-between px-7 py-3.5">
        <span className="font-heading font-bold text-xl text-[#111]">Stay<em className="text-[#E8472A] not-italic">Ease.</em></span>
        <div className="text-sm text-[#888] flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#E8472A]" /> Secure verification</div>
      </nav>
      <div className="max-w-lg mx-auto w-full px-6 py-10">
        <div className="bg-white border border-[#E8E8E8] rounded-xl p-7">
          <div className="flex rounded-lg overflow-hidden border border-[#E8E8E8] mb-7">
            {steps.map((s, i) => (
              <div key={s} className={`flex-1 py-2.5 text-center text-xs font-medium transition-colors ${i+1 === kycStep ? 'bg-[#E8472A] text-white' : i+1 < kycStep ? 'bg-[#FEF0EE] text-[#E8472A]' : 'bg-[#F5F5F5] text-[#888]'}`}>
                {i+1 < kycStep ? '✓ ' : ''}{s}
              </div>
            ))}
          </div>

          {kycStep === 1 && (
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111] mb-4">Select your ID type</h2>
              {[['passport','Passport'], ['national_id','National ID'], ['driving_licence','Driving Licence']].map(([id, label]) => (
                <button key={id} onClick={() => setDocType(id)} className={`w-full flex items-center justify-between p-4 border rounded-xl mb-2.5 transition-colors ${docType === id ? 'border-[#E8472A] bg-[#FEF0EE]' : 'border-[#E8E8E8] hover:bg-[#F9F9F9]'}`}>
                  <span className="text-sm font-medium text-[#111]">{label}</span>
                  {docType === id && <Check size={16} className="text-[#E8472A]" />}
                </button>
              ))}
            </div>
          )}

          {kycStep === 2 && (
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111] mb-2">Upload your {docType.replace('_', ' ')}</h2>
              <p className="text-sm text-[#888] mb-5">Upload a clear photo of the front of your document.</p>
              <div className="border-2 border-dashed border-[#E8E8E8] rounded-xl p-10 text-center cursor-pointer hover:border-[#E8472A] hover:bg-[#FEF0EE]/30 transition-colors">
                <Upload size={32} className="text-[#888] mx-auto mb-2.5" />
                <p className="text-sm text-[#888]">Click to upload or drag & drop</p>
                <span className="text-xs text-[#888] mt-1 block">JPEG, PNG · Max 10MB</span>
              </div>
            </div>
          )}

          {kycStep === 3 && (
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111] mb-2">Take a selfie</h2>
              <p className="text-sm text-[#888] mb-5">We need to verify that the document belongs to you.</p>
              <div className="border-2 border-dashed border-[#E8E8E8] rounded-xl p-10 text-center cursor-pointer hover:border-[#E8472A] transition-colors">
                <User size={32} className="text-[#888] mx-auto mb-2.5" />
                <p className="text-sm text-[#888]">Click to open camera</p>
              </div>
            </div>
          )}

          {kycStep === 4 && (
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111] mb-2">Review your submission</h2>
              <p className="text-sm text-[#888] mb-5">Please confirm the details below are correct.</p>
              <div className="bg-[#F5F5F5] rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-[#444]"><Check size={14} className="text-[#0F6E56]" /> Document type: {docType.replace('_', ' ')}</div>
                <div className="flex items-center gap-2 text-sm text-[#444] mt-2"><Check size={14} className="text-[#0F6E56]" /> Document photo uploaded</div>
                <div className="flex items-center gap-2 text-sm text-[#444] mt-2"><Check size={14} className="text-[#0F6E56]" /> Selfie captured</div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={() => kycStep > 1 ? setKycStep(kycStep - 1) : navigate('/profile')}>
              ← {kycStep > 1 ? 'Back' : 'Cancel'}
            </Button>
            {kycStep < steps.length ? (
              <Button variant="primary" onClick={() => setKycStep(kycStep + 1)}>Continue →</Button>
            ) : (
              <Button variant="primary" onClick={handleComplete}>Submit for review</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
export const AdminPage: React.FC = () => {
  const { notify } = useNotification();
  const [activeTab, setActiveTab] = useState('overview');
  const allListings: Listing[] = [...mockListings, ...getActiveListings()];
  const allBookings = getBookings();
  const registeredUsers = JSON.parse(localStorage.getItem('stayease_registered_users') ?? '[]') as typeof mockUsers;
  const allUsers = [...mockUsers, ...registeredUsers];

  const totalGMV = allBookings.reduce((s, b) => s + b.total, 0);

  return (
    <div className="min-h-screen flex bg-[#111]">
      <div className="w-52 flex-shrink-0 bg-[#1A1A2E] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10">
          <span className="font-heading font-bold text-base text-white">Stay<em className="text-[#E8472A] not-italic">Ease.</em> <span className="text-xs font-normal text-white/40">Admin</span></span>
        </div>
        {[['overview','Overview'], ['users','Users'], ['listings','Listings'], ['bookings','Bookings'], ['disputes','Disputes']].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`flex items-center gap-2.5 px-5 py-3 text-sm transition-colors ${activeTab === id ? 'bg-[#E8472A]/20 text-[#E8472A] font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-[#F9F9F9] overflow-y-auto">
        <div className="px-6 py-5 border-b border-[#E8E8E8] bg-white flex items-center justify-between">
          <h1 className="font-heading text-lg font-bold text-[#111] capitalize">{activeTab}</h1>
          <span className="text-xs text-[#888]">Admin Portal</span>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-4 gap-3">
              {[
                ['$' + totalGMV.toLocaleString(), 'Platform GMV', '+12%'],
                [String(allBookings.length), 'Total Bookings', 'All time'],
                [String(allUsers.length), 'Registered Users', 'Total'],
                [String(allListings.length), 'Active Listings', 'Published'],
              ].map(([v, l, s]) => (
                <div key={l} className="bg-white border border-[#E8E8E8] rounded-xl p-4">
                  <div className="text-xs text-[#888] mb-1">{l}</div>
                  <div className="font-heading text-2xl font-bold text-[#111] mb-0.5">{v}</div>
                  <div className="text-xs text-[#0F6E56]">{s}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead><tr className="bg-[#F5F5F5] text-[#888]">{['Name','Email','Role','Status','Actions'].map(h => <th key={h} className="text-left px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id} className="border-t border-[#E8E8E8] hover:bg-[#F9F9F9]">
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-[#888]">{u.email}</td>
                      <td className="px-4 py-3 capitalize">{u.role}</td>
                      <td className="px-4 py-3"><span className="bg-[#E1F5EE] text-[#085041] text-[10px] px-2 py-0.5 rounded-full font-medium">Active</span></td>
                      <td className="px-4 py-3">
                        <button onClick={() => notify(`Suspended ${u.name}`, 'error')} className="text-[#E8472A] hover:underline mr-3">Suspend</button>
                        <button onClick={() => notify(`Reset password sent to ${u.email}`, 'info')} className="text-[#888] hover:underline">Reset PW</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'listings' && (
            <div className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead><tr className="bg-[#F5F5F5] text-[#888]">{['Title','Location','Host','Price','Type','Actions'].map(h => <th key={h} className="text-left px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {allListings.map(l => (
                    <tr key={l.id} className="border-t border-[#E8E8E8] hover:bg-[#F9F9F9]">
                      <td className="px-4 py-3 font-medium max-w-[180px] truncate">{l.title}</td>
                      <td className="px-4 py-3 text-[#888]">{l.location.city}</td>
                      <td className="px-4 py-3">{l.host.name}</td>
                      <td className="px-4 py-3">${l.price}/night</td>
                      <td className="px-4 py-3 capitalize">{l.type}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => notify(`Removed listing: ${l.title}`, 'error')} className="text-[#E8472A] hover:underline">Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead><tr className="bg-[#F5F5F5] text-[#888]">{['Ref','Listing','Check-in','Amount','Status','Actions'].map(h => <th key={h} className="text-left px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {allBookings.map(b => {
                    const listing = allListings.find(l => l.id === b.listingId) ?? mockListings[0];
                    return (
                      <tr key={b.id} className="border-t border-[#E8E8E8] hover:bg-[#F9F9F9]">
                        <td className="px-4 py-3 font-mono">{b.bookingRef.slice(0,16)}</td>
                        <td className="px-4 py-3 max-w-[150px] truncate">{listing.title}</td>
                        <td className="px-4 py-3">{fmtDate(b.checkIn)}</td>
                        <td className="px-4 py-3 font-medium">${b.total}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusCls[b.status]}`}>{b.status}</span></td>
                        <td className="px-4 py-3">
                          <button onClick={() => notify(`Refund issued for ${b.bookingRef}`, 'info')} className="text-[#888] hover:underline">Refund</button>
                        </td>
                      </tr>
                    );
                  })}
                  {allBookings.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-[#888]">No bookings in storage yet (mock bookings shown in overview).</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'disputes' && (
            <div className="text-center py-16 text-[#888]">
              <ShieldCheck size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No open disputes.</p>
              <p className="text-xs mt-1">Disputes are filed via the Resolution Center after checkout.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
