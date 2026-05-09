import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, MessageSquare, Map, FileDown } from 'lucide-react';
import Button from '../components/ui/Button';
import { mockListings } from '../data/mockData';
import { useBooking } from '../context/BookingContext';

const fmt = (d: string) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
};

const ConfirmationPage: React.FC = () => {
  const navigate = useNavigate();
  const { confirmedBooking } = useBooking();

  const listing = mockListings.find(l => l.id === confirmedBooking?.listingId) ?? mockListings[0];
  const b = confirmedBooking ?? {
    listingId: listing.id,
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    guestCount: 2,
    nights: 5,
    pricePerNight: listing.price,
    cleaningFee: 45,
    serviceFee: 87,
    taxes: 62,
    total: listing.price * 5 + 45 + 87 + 62,
    bookingRef: 'STAY-DEMO-XXXX',
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <nav className="bg-white border-b border-[#E8E8E8] flex items-center justify-between px-7 py-3.5">
        <span className="font-heading font-bold text-xl text-[#111]">Stay<em className="text-[#E8472A] not-italic">Ease.</em></span>
        <div className="text-sm text-[#888]">Need help? <span className="text-[#E8472A] cursor-pointer">Contact support</span></div>
      </nav>

      <div className="max-w-2xl mx-auto w-full px-6 py-10">
        {/* HERO */}
        <div className="text-center mb-8">
          <div className="w-[72px] h-[72px] bg-[#E1F5EE] rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={36} className="text-[#0F6E56]" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[#111] mb-2 tracking-tight">Booking Confirmed!</h1>
          <p className="text-sm text-[#888]">Your reservation has been confirmed. Check your email for full details.</p>
        </div>

        {/* REF */}
        <div className="bg-[#F5F5F5] rounded-xl p-4 text-center mb-6">
          <p className="text-xs text-[#888] mb-1.5">Your booking reference</p>
          <strong className="font-heading text-2xl font-extrabold text-[#111] tracking-widest">{b.bookingRef}</strong>
        </div>

        {/* CARD */}
        <div className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden mb-6">
          <div className="bg-[#111] px-5 py-3.5 flex items-center justify-between">
            <span className="text-white text-sm font-medium">Reservation details</span>
            <span className="text-white/50 text-xs">Status: Confirmed ✓</span>
          </div>
          <div className="p-5">
            <div className="flex gap-3.5 mb-4 pb-4 border-b border-[#E8E8E8]">
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                <img src={listing.images[0]} alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#111] mb-1">{listing.title}</h3>
                <p className="text-xs text-[#888] mb-1">{listing.location.city}, {listing.location.country} · {listing.type}</p>
                <div className="text-xs text-[#888]">Host: {listing.host.name}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-[#E8E8E8]">
              {[
                ['CHECK IN', fmt(b.checkIn)],
                ['CHECK OUT', fmt(b.checkOut)],
                ['GUESTS', `${b.guestCount} adult${b.guestCount > 1 ? 's' : ''}`],
                ['DURATION', `${b.nights} night${b.nights > 1 ? 's' : ''}`],
                ['BOOKING TYPE', listing.isInstantBook ? 'Instant Book' : 'Request'],
                ['PAYMENT', 'Visa ···3456'],
              ].map(([l, v]) => (
                <div key={l}><label className="block text-[10px] font-semibold text-[#888] uppercase tracking-wide mb-0.5">{l}</label><span className="text-sm font-medium text-[#111]">{v}</span></div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#888]">Total paid</span>
              <strong className="font-heading text-xl font-extrabold text-[#111]">${b.total}</strong>
            </div>
          </div>
        </div>

        {/* NEXT STEPS */}
        <div className="grid grid-cols-3 gap-3 mb-7">
          {[
            { icon: <MessageSquare size={18} className="text-[#E8472A]" />, title: 'Message host', desc: 'Say hello and ask any questions before arrival.', action: () => navigate('/messages') },
            { icon: <Map size={18} className="text-[#E8472A]" />, title: 'Get directions', desc: 'Save the address and get turn-by-turn directions.', action: () => {} },
            { icon: <FileDown size={18} className="text-[#E8472A]" />, title: 'Download receipt', desc: 'Save your booking receipt as PDF for your records.', action: () => window.print() },
          ].map(s => (
            <button key={s.title} onClick={s.action} className="border border-[#E8E8E8] rounded-xl p-4 text-center cursor-pointer hover:border-[#E8472A]/40 transition-colors">
              <div className="w-10 h-10 bg-[#FEF0EE] rounded-full flex items-center justify-center mx-auto mb-2.5">{s.icon}</div>
              <h4 className="text-sm font-medium text-[#111] mb-1">{s.title}</h4>
              <p className="text-xs text-[#888] leading-relaxed">{s.desc}</p>
            </button>
          ))}
        </div>

        <div className="flex gap-2.5">
          <Button variant="primary" fullWidth onClick={() => navigate('/profile')}>Go to my trips</Button>
          <Button variant="outline" fullWidth onClick={() => navigate('/search')}>Explore more stays</Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;
