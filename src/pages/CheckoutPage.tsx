import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CreditCard, Smartphone, Star, Shield, RefreshCw, Phone } from 'lucide-react';
import { mockListings } from '../data/mockData';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { addBooking } from '../services/storage';

const fmt = (d: string) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
};

// Larger, more spacious field component used only in this page
const Field: React.FC<{
  label: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, placeholder, type = 'text', value, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold text-[#555] uppercase tracking-widest">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="border-2 border-[#E8E8E8] rounded-xl px-4 py-3.5 text-base text-[#111] outline-none focus:border-[#E8472A] transition-colors bg-white placeholder:text-[#CCC]"
    />
  </div>
);

const SectionCard: React.FC<{ step: number; title: string; children: React.ReactNode }> = ({ step, title, children }) => (
  <div className="bg-white border border-[#E8E8E8] rounded-2xl overflow-hidden mb-6 shadow-sm">
    {/* Section header bar */}
    <div className="flex items-center gap-4 px-8 py-5 border-b border-[#E8E8E8] bg-[#FAFAFA]">
      <div className="w-9 h-9 rounded-full bg-[#E8472A] text-white font-bold text-base flex items-center justify-center flex-shrink-0">
        {step}
      </div>
      <h2 className="font-heading text-xl font-bold text-[#111]">{title}</h2>
    </div>
    <div className="px-8 py-7">{children}</div>
  </div>
);

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { booking, confirmBooking } = useBooking();
  const { user } = useAuth();
  const { notify } = useNotification();

  const listing = mockListings.find(l => l.id === booking?.listingId) ?? mockListings[0];
  const b = booking ?? {
    listingId: listing.id,
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    guestCount: 1,
    nights: 5,
    pricePerNight: listing.price,
    cleaningFee: 45,
    serviceFee: Math.round(listing.price * 5 * 0.12),
    taxes: Math.round(listing.price * 5 * 0.1),
    total: listing.price * 5 + 45 + Math.round(listing.price * 5 * 0.12) + Math.round(listing.price * 5 * 0.1),
  };

  const [payMethod, setPayMethod] = useState('card');
  const [cancelPolicy, setCancelPolicy] = useState('flexible');
  const [coupon, setCoupon] = useState('');
  const [firstName, setFirstName] = useState(user?.name.split(' ')[0] ?? '');
  const [lastName, setLastName] = useState(user?.name.split(' ').slice(1).join(' ') ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [specialReq, setSpecialReq] = useState('');

  const displayTotal = cancelPolicy === 'nonrefund' ? Math.round(b.total * 0.9) : b.total;

  const handleConfirm = () => {
    if (!user) { navigate('/login'); return; }
    const ref = confirmBooking();
    addBooking({
      id: `b_${Date.now()}`,
      userId: user.id,
      listingId: b.listingId,
      checkIn: b.checkIn,
      checkOut: b.checkOut,
      guestCount: b.guestCount,
      nights: b.nights,
      pricePerNight: b.pricePerNight,
      cleaningFee: b.cleaningFee,
      serviceFee: b.serviceFee,
      taxes: b.taxes,
      total: displayTotal,
      bookingRef: ref,
      status: 'confirmed',
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    });
    notify('Booking confirmed! Check My Trips for details.');
    navigate('/booking-confirmation');
  };

  const payMethods = [
    { id: 'card',   label: 'Credit / Debit Card', icon: <CreditCard size={18} /> },
    { id: 'paypal', label: 'PayPal',               icon: <span className="text-base">🅿️</span> },
    { id: 'apple',  label: 'Apple Pay',             icon: <span className="text-base">🍎</span> },
    { id: 'google', label: 'Google Pay',            icon: <Smartphone size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">

      {/* ── TOP NAV ── */}
      <nav className="bg-white border-b-2 border-[#E8E8E8] flex items-center justify-between px-10 py-4 sticky top-0 z-50">
        <span className="font-heading font-black text-2xl text-[#111]">
          Stay<em className="text-[#E8472A] not-italic">Ease.</em>
        </span>
        <div className="flex items-center gap-2 text-sm font-medium text-[#555]">
          <Lock size={15} className="text-[#E8472A]" />
          Secure checkout
        </div>
      </nav>

      <div className="max-w-6xl mx-auto w-full px-8 py-10 grid grid-cols-[1fr_420px] gap-8 items-start">

        {/* ══ LEFT COLUMN ══ */}
        <div>

          {/* ── 1. YOUR DETAILS ── */}
          <SectionCard step={1} title="Your details">
            <div className="grid grid-cols-2 gap-5 mb-5">
              <Field label="First name"    placeholder="Alice"               value={firstName}  onChange={e => setFirstName(e.target.value)} />
              <Field label="Last name"     placeholder="Morgan"              value={lastName}   onChange={e => setLastName(e.target.value)} />
              <Field label="Email address" type="email" placeholder="alice@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              <Field label="Phone number"  placeholder="+1 (555) 000-0000"  value={phone}      onChange={e => setPhone(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#555] uppercase tracking-widest">Special requests (optional)</label>
              <input
                placeholder="e.g. early check-in, ground floor room, airport transfer…"
                value={specialReq}
                onChange={e => setSpecialReq(e.target.value)}
                className="border-2 border-[#E8E8E8] rounded-xl px-4 py-3.5 text-base text-[#111] outline-none focus:border-[#E8472A] transition-colors bg-white placeholder:text-[#CCC]"
              />
            </div>
          </SectionCard>

          {/* ── 2. PAYMENT METHOD ── */}
          <SectionCard step={2} title="Payment method">
            {/* Method tabs */}
            <div className="flex gap-3 mb-7 flex-wrap">
              {payMethods.map(m => (
                <button
                  key={m.id}
                  onClick={() => setPayMethod(m.id)}
                  className={`flex items-center gap-2.5 text-sm font-semibold px-5 py-3 border-2 rounded-xl transition-colors ${
                    payMethod === m.id
                      ? 'border-[#E8472A] bg-[#FEF0EE] text-[#E8472A]'
                      : 'border-[#E8E8E8] text-[#555] hover:border-[#E8472A]/40 hover:bg-[#FAFAFA]'
                  }`}
                >
                  {m.icon} {m.label}
                </button>
              ))}
            </div>

            {/* Card fields */}
            <div className="space-y-5">
              <Field label="Card number"     placeholder="1234  5678  9012  3456" />
              <Field label="Cardholder name" placeholder={`${firstName} ${lastName}`.trim() || 'Alice Morgan'} />
              <div className="grid grid-cols-3 gap-5">
                <Field label="Expiry date"  placeholder="MM / YY" />
                <Field label="CVV"          placeholder="•••" />
                <Field label="ZIP / Postal" placeholder="75001" />
              </div>
            </div>

            {/* Security note */}
            <div className="flex items-center gap-2.5 mt-6 bg-[#F5F5F5] rounded-xl px-4 py-3">
              <Lock size={15} className="text-[#E8472A] flex-shrink-0" />
              <p className="text-sm text-[#666]">Your payment info is encrypted and never stored. <span className="font-semibold text-[#444]">PCI-DSS compliant.</span></p>
            </div>
          </SectionCard>

          {/* ── 3. CANCELLATION POLICY ── */}
          <SectionCard step={3} title="Cancellation policy">
            <div className="space-y-4">
              {[
                {
                  id: 'flexible',
                  title: 'Flexible — Free cancellation',
                  desc: 'Cancel up to 5 days before check-in for a full refund.',
                  badge: 'Recommended',
                },
                {
                  id: 'nonrefund',
                  title: `Non-refundable — Save 10%`,
                  desc: `Pay $${Math.round(b.total * 0.9).toLocaleString()} instead of $${b.total.toLocaleString()}. No refund if cancelled.`,
                  badge: 'Best price',
                },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setCancelPolicy(opt.id)}
                  className={`w-full flex items-start gap-4 p-5 border-2 rounded-2xl text-left transition-all ${
                    cancelPolicy === opt.id
                      ? 'border-[#E8472A] bg-[#FEF0EE]'
                      : 'border-[#E8E8E8] hover:border-[#E8472A]/40 hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center transition-colors ${
                    cancelPolicy === opt.id ? 'border-[#E8472A] bg-[#E8472A]' : 'border-[#CCC]'
                  }`}>
                    {cancelPolicy === opt.id && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1.5">
                      <h4 className="text-base font-bold text-[#111]">{opt.title}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                        opt.id === 'flexible' ? 'bg-[#E1F5EE] text-[#085041]' : 'bg-[#FEF0EE] text-[#E8472A]'
                      }`}>{opt.badge}</span>
                    </div>
                    <p className="text-sm text-[#666] leading-relaxed">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* ══ RIGHT COLUMN: BOOKING SUMMARY ══ */}
        <div className="sticky top-[88px]">
          <div className="bg-white border border-[#E8E8E8] rounded-2xl overflow-hidden shadow-md">

            {/* Summary header */}
            <div className="px-6 py-5 border-b border-[#E8E8E8] bg-[#FAFAFA]">
              <h3 className="font-heading text-lg font-bold text-[#111]">Booking summary</h3>
            </div>

            {/* Listing info */}
            <div className="px-6 py-5 border-b border-[#E8E8E8]">
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-[#E8E8E8]">
                  <img src={listing.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-bold text-[#111] mb-1 leading-snug">{listing.title}</h4>
                  <p className="text-sm text-[#888] mb-2">{listing.location.city}, {listing.location.country}</p>
                  <div className="flex items-center gap-1.5 text-sm text-[#E8472A] font-semibold">
                    <Star size={13} className="fill-[#E8472A]" />
                    {listing.rating} · <span className="text-[#888] font-normal">{listing.reviewCount.toLocaleString()} reviews</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dates & guests grid */}
            <div className="px-6 py-5 border-b border-[#E8E8E8]">
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['CHECK IN',  fmt(b.checkIn)],
                  ['CHECK OUT', fmt(b.checkOut)],
                  ['GUESTS',    `${b.guestCount} adult${b.guestCount > 1 ? 's' : ''}`],
                  ['DURATION',  `${b.nights} night${b.nights > 1 ? 's' : ''}`],
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <p className="text-[11px] font-bold text-[#888] uppercase tracking-widest mb-1">{lbl}</p>
                    <p className="text-sm font-semibold text-[#111]">{val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price breakdown */}
            <div className="px-6 py-5 border-b border-[#E8E8E8] space-y-3">
              {[
                [`$${b.pricePerNight} × ${b.nights} nights`, `$${b.pricePerNight * b.nights}`],
                ['Cleaning fee',          `$${b.cleaningFee}`],
                ['StayEase service fee',  `$${b.serviceFee}`],
                ['Taxes',                 `$${b.taxes}`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-sm text-[#666]">{label}</span>
                  <span className="text-sm font-medium text-[#111]">{value}</span>
                </div>
              ))}
              {cancelPolicy === 'nonrefund' && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#0F6E56] font-medium">Non-refundable discount</span>
                  <span className="text-sm font-bold text-[#0F6E56]">−${b.total - displayTotal}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="px-6 py-4 border-b border-[#E8E8E8]">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-[#111]">Total (USD)</span>
                <span className="text-2xl font-extrabold text-[#111]">${displayTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Promo code */}
            <div className="px-6 py-4 border-b border-[#E8E8E8]">
              <p className="text-xs font-bold text-[#555] uppercase tracking-widest mb-2">Promo code</p>
              <div className="flex gap-2">
                <input
                  value={coupon}
                  onChange={e => setCoupon(e.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 border-2 border-[#E8E8E8] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#E8472A] transition-colors"
                />
                <button className="bg-[#111] text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-[#333] transition-colors">
                  Apply
                </button>
              </div>
            </div>

            {/* Confirm button */}
            <div className="px-6 py-5">
              <button
                onClick={handleConfirm}
                className="w-full bg-[#E8472A] text-white text-base font-bold py-4 rounded-xl hover:bg-[#C93D22] transition-colors flex items-center justify-center gap-2.5 mb-3"
              >
                <Lock size={16} /> Confirm & Pay ${displayTotal.toLocaleString()}
              </button>
              <p className="text-xs text-[#888] text-center leading-relaxed mb-4">
                By confirming, you agree to StayEase's{' '}
                <span className="text-[#E8472A] font-medium cursor-pointer hover:underline">Terms</span>,{' '}
                <span className="text-[#E8472A] font-medium cursor-pointer hover:underline">Guest Refund Policy</span>, and{' '}
                <span className="text-[#E8472A] font-medium cursor-pointer hover:underline">Privacy Policy</span>.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E8E8E8]">
                {[
                  [<Shield size={14} />,    'Secure payment'],
                  [<RefreshCw size={14} />, 'Free cancellation'],
                  [<Phone size={14} />,     '24/7 support'],
                ].map(([icon, label]) => (
                  <div key={label as string} className="flex flex-col items-center gap-1 text-center">
                    <div className="text-[#E8472A]">{icon as React.ReactNode}</div>
                    <span className="text-[10px] text-[#888] font-medium leading-tight">{label as string}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CheckoutPage;
