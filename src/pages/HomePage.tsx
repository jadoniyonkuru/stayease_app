import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, ChevronDown, Heart, ZoomIn,
  Map, CalendarDays, Building2, ArrowUp,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { mockListings } from '../data/mockData';

const LOCATIONS = ['Kigali', 'Paris', 'Bali', 'New York', 'Tokyo', 'Cape Town'];

const HOW_STEPS = [
  {
    num: '01/',
    icon: <Map size={56} className="text-[#E8472A]" />,
    title: 'Input your location to start looking for landmarks.',
    desc: 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Nostrum, amet?',
  },
  {
    num: '01/',
    icon: <CalendarDays size={56} className="text-[#E8472A]" />,
    title: 'Make an appointment at the place you want to visit.',
    desc: 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Nostrum, amet?',
  },
  {
    num: '01/',
    icon: <Building2 size={56} className="text-[#E8472A]" />,
    title: 'Visit the place and enjoy the experience.',
    desc: 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Nostrum, amet?',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What Types Of Houses Are Available For Rent?',
    a: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions.',
  },
  { q: 'What Is The Rental Application Process?',     a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
  { q: 'What Are Your Rental Rates?',                 a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
  { q: 'What Are The Lease Terms?',                   a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
  { q: 'Duis ultricies urna ut odio bibendum varius?', a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
];

const ARTICLES = [
  {
    time: '9 hours ago',
    category: 'Events',
    title: 'Etiam Dapibus Metus Aliquam Orci Venenatis, Suscipit Efficitur.',
    author: 'Ethan Blackwood',
    role: 'Engineer',
    img: 'https://images.unsplash.com/photo-1524601500432-1e1a4c71d692?w=800',
  },
  {
    time: 'Oct 02, 2023',
    category: 'Events',
    title: 'Ut ut velit et eros gravida rutrum at sit amet ligula.',
    author: 'Pranoti Deshpande',
    role: 'Engineer',
    img: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
  },
  {
    time: '2 days ago',
    category: 'Travel',
    title: 'Discover the hidden gems of Kigali, the city of a thousand hills.',
    author: 'Alice Morgan',
    role: 'Writer',
    img: 'https://images.unsplash.com/photo-1578469550956-0e16b69c6a3d?w=800',
  },
];

/* Wave SVG overlay for orange sections */
const WaveOverlay = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 400" preserveAspectRatio="none">
    <path d="M0,80  C400,180 900,0  1440,90"  stroke="rgba(255,255,255,0.08)" fill="none" strokeWidth="2" />
    <path d="M0,170 C350,270 950,80 1440,180" stroke="rgba(255,255,255,0.08)" fill="none" strokeWidth="2" />
    <path d="M0,260 C380,350 870,160 1440,280" stroke="rgba(255,255,255,0.08)" fill="none" strokeWidth="2" />
    <path d="M0,340 C420,430 920,240 1440,360" stroke="rgba(255,255,255,0.08)" fill="none" strokeWidth="2" />
  </svg>
);

const CARDS_VISIBLE = 3;

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation]       = useState('');
  const [openFaq, setOpenFaq]         = useState<number>(0);   // first open by default
  const [placeIdx, setPlaceIdx]       = useState(0);
  const [showTop, setShowTop]         = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const canPrev = placeIdx > 0;
  const canNext = placeIdx < mockListings.length - CARDS_VISIBLE;

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar />

      {/* ── HERO ── */}
      <div
        className="relative flex flex-col items-center justify-center text-white overflow-hidden"
        style={{
          minHeight: 680,
          background: 'url(https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=1920) center/cover no-repeat',
          borderRadius: '0 0 2.5rem 2.5rem',
        }}
      >
        <div className="absolute inset-0 bg-black/58" />
        <div className="relative z-10 text-center px-8 w-full max-w-5xl mx-auto py-24">

          {/* Heading */}
          <h1
            className="font-heading font-extrabold leading-none mb-8"
            style={{ fontSize: 'clamp(3.8rem, 7vw, 6.5rem)', letterSpacing: '-0.01em' }}
          >
            Find Your{' '}
            <em
              className="not-italic"
              style={{
                color: '#E8472A',
                fontFamily: "'Dancing Script', 'Pacifico', cursive",
                fontWeight: 700,
                fontSize: '1.08em',
              }}
            >
              Dream
            </em>
            {' '}Place
          </h1>

          <p className="text-white/80 text-xl mb-14 max-w-2xl mx-auto leading-relaxed">
            It is a long established fact that a reader will be distracted by the readable
            content of a page when looking at its layout.
          </p>

          {/* Search bar */}
          <div
            className="bg-white rounded-full flex items-stretch shadow-2xl mx-auto"
            style={{ maxWidth: 860, padding: '8px 8px 8px 0' }}
          >
            {/* What are you looking for */}
            <div className="flex items-center gap-3 flex-1 px-7">
              <Search size={22} className="text-[#888] flex-shrink-0" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="What are you looking for?"
                className="w-full text-base text-[#333] outline-none bg-transparent placeholder-[#BBB]"
                style={{ borderBottom: '1.5px solid #DEDEDE', paddingBottom: 3 }}
              />
            </div>

            <div className="w-px bg-[#E8E8E8] my-3 flex-shrink-0" />

            {/* Location */}
            <div className="flex items-center gap-2 px-6">
              <MapPin size={20} className="text-[#888] flex-shrink-0" />
              <div className="relative flex items-center">
                <select
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="text-base text-[#555] outline-none bg-transparent cursor-pointer appearance-none pr-5"
                  style={{ borderBottom: '1.5px solid #DEDEDE', paddingBottom: 3 }}
                >
                  <option value="">Location</option>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <ChevronDown size={14} className="text-[#888] absolute right-0 pointer-events-none" />
              </div>
            </div>

            {/* Search button */}
            <button
              onClick={() => navigate(`/search?q=${searchQuery}&location=${location}`)}
              className="bg-[#E8472A] hover:bg-[#C93D22] text-white rounded-full font-semibold transition-colors flex-shrink-0"
              style={{ padding: '14px 36px', fontSize: '1rem' }}
            >
              Search places
            </button>
          </div>
        </div>
      </div>

      {/* ── ORANGE SECTION (3 parts) ── */}
      <div className="bg-[#E8472A] relative overflow-hidden">
        <WaveOverlay />

        {/* Part 1: Large paragraph with mixed-opacity text */}
        <div className="relative z-10 px-8 pt-12 pb-8 max-w-4xl">
          <p className="text-white font-sans font-semibold leading-normal" style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)' }}>
            <span className="text-white">We understand the hassle of finding a</span>{' '}
            <span className="text-white">popular restaurant</span>{' '}
            <span className="text-white">or highly reviewed museum</span>{' '}
            <span className="text-white/55">during tours.</span>{' '}
            <span className="text-white">We are here to make</span>{' '}
            <span className="text-white/55">the process</span>{' '}
            <span className="text-white">simple</span>{' '}
            <span className="text-white/55">and smooth.</span>{' '}
            <span className="text-white/55">Our dedicated</span>{' '}
            <span className="text-white">platform</span>{' '}
            <span className="text-white">lets you find and visit</span>{' '}
            <span className="text-white/55">hundreds of incredible</span>{' '}
            <span className="text-white">spots</span>{' '}
            <span className="text-white/55">in various</span>{' '}
            <span className="text-white">categories.</span>
          </p>
        </div>

        {/* Part 2: Find your perfect interest */}
        <div className="relative z-10 px-16 pb-24 flex gap-12 max-w-7xl mx-auto items-start">
          {/* Left: heading + script + image */}
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-extrabold text-white leading-tight mb-2" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}>
              Find your perfect
            </h2>
            <p className="font-script text-white mb-8" style={{ fontSize: '3.5rem', fontWeight: 700 }}>
              interest
            </p>
            <div className="rounded-2xl overflow-hidden" style={{ maxWidth: 520 }}>
              <img
                src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=900"
                alt="Traveler"
                className="w-full h-80 object-cover"
              />
            </div>
          </div>

          {/* Right: description + bullets + button */}
          <div className="flex-1 min-w-0 pt-4">
            <p className="text-white/80 text-lg leading-relaxed mb-8">
              Want to have a fantastic travel experience? Let us connect you with diverse
              categories of businesses, public spots, and landmarks around you.
            </p>
            <ul className="space-y-5 mb-12">
              {[
                'Find popular businesses and important sites near you.',
                'Get place recommendations based on your preferences.',
                'Explore major spots and landmarks around your location.',
                'Discover diverse categories to navigate various areas.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4 text-white text-lg leading-relaxed">
                  <span className="w-2.5 h-2.5 rounded-full bg-white mt-2.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <button className="bg-white text-[#111] font-semibold text-base px-10 py-4 rounded-lg hover:bg-white/90 transition-colors">
              Get Started Now
            </button>
          </div>
        </div>

        {/* Part 3: We're Here to Connect */}
        <div className="relative z-10 px-16 pt-8 pb-16 max-w-4xl">
          <h2 className="text-white font-heading font-extrabold leading-tight" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
            We're — Here to<br />
            Connect Businesses &<br />
            <span className="font-script" style={{ fontSize: '1.05em', fontWeight: 700 }}>Travel Enthusiasts</span>
            {' '}on Our<br />
            Platform
          </h2>
        </div>
      </div>

      {/* ── BEST WAY ── */}
      <div className="bg-[#f5f2ee] py-28 px-12">
        <div className="max-w-6xl mx-auto text-center mb-20">
          <p className="font-script text-[#E8472A] text-4xl mb-3">Best Way</p>
          <h2 className="font-heading text-5xl font-extrabold text-[#111] mb-4">
            Find Your Dream Place The Best Way
          </h2>
          <p className="text-[#777] text-lg">
            Discover exciting categories.{' '}
            <span className="text-[#E8472A] font-semibold">Find what you're looking for.</span>
          </p>
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-3 divide-x divide-[#DDD9D5]">
          {HOW_STEPS.map((step, i) => (
            <div key={i} className="px-14 py-6">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[#BBB] text-lg font-medium">{step.num}</span>
                {step.icon}
              </div>
              <h3 className="font-heading font-bold text-[#111] text-xl mb-3 leading-snug">{step.title}</h3>
              <p className="text-base text-[#888] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── PLACES (carousel) ── */}
      <div className="bg-white py-28 px-12">
        <div className="max-w-6xl mx-auto text-center mb-16">
          <p className="font-script text-[#E8472A] text-4xl mb-3">Places</p>
          <h2 className="font-heading text-5xl font-extrabold text-[#111] mb-4">
            Discover Your Favourite Place
          </h2>
          <p className="text-[#777] text-lg">
            Discover exciting categories.{' '}
            <span className="text-[#E8472A] font-semibold">Find what you're looking for.</span>
          </p>
        </div>

        {/* Carousel */}
        <div className="max-w-6xl mx-auto relative">
          {/* Left arrow */}
          <button
            onClick={() => setPlaceIdx(i => Math.max(0, i - 1))}
            disabled={!canPrev}
            className="absolute -left-7 top-1/2 -translate-y-1/2 z-10 w-14 h-14 bg-white border border-[#E8E8E8] rounded-full shadow-lg flex items-center justify-center hover:bg-[#E8472A] hover:text-white hover:border-[#E8472A] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Cards */}
          <div className="grid grid-cols-3 gap-7 overflow-hidden">
            {mockListings.slice(placeIdx, placeIdx + CARDS_VISIBLE).map(listing => (
              <div
                key={listing.id}
                className="rounded-3xl overflow-hidden border border-[#EBEBEB] bg-white shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/listing/${listing.id}`)}
              >
                <div className="relative h-64">
                  <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                    <span className="bg-[#E8472A] text-white text-sm font-bold px-3 py-1.5 rounded">10% OFF</span>
                    <span className="bg-[#E8472A]/90 text-white text-xs px-2.5 py-1 rounded">$100 off $399: eblwc</span>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm" onClick={e => e.stopPropagation()}>
                      <Heart size={16} className="text-[#555]" />
                    </button>
                    <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm" onClick={e => e.stopPropagation()}>
                      <ZoomIn size={16} className="text-[#555]" />
                    </button>
                  </div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 bg-[#E8472A] rounded-full flex items-center justify-center shadow-md">
                    <MapPin size={20} className="text-white" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-semibold text-[#111] text-base mb-1.5 leading-snug">{listing.title}</h3>
                  <p className="text-sm text-[#999]">{listing.location.city}, {listing.location.country}</p>
                  <div className="flex items-center gap-1 mt-3">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={`text-lg ${s <= Math.round(listing.rating) ? 'text-[#E8472A]' : 'text-[#DDD]'}`}>★</span>
                    ))}
                    <span className="text-sm text-[#999] ml-1.5">({listing.reviewCount})</span>
                  </div>
                  <p className="text-lg font-bold text-[#111] mt-2">
                    ${listing.price}<span className="font-normal text-sm text-[#999]">/night</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => setPlaceIdx(i => Math.min(mockListings.length - CARDS_VISIBLE, i + 1))}
            disabled={!canNext}
            className="absolute -right-7 top-1/2 -translate-y-1/2 z-10 w-14 h-14 bg-white border border-[#E8E8E8] rounded-full shadow-lg flex items-center justify-center hover:bg-[#E8472A] hover:text-white hover:border-[#E8472A] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: mockListings.length - CARDS_VISIBLE + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPlaceIdx(i)}
              className={`h-2.5 rounded-full transition-all ${i === placeIdx ? 'w-8 bg-[#E8472A]' : 'w-2.5 bg-[#DDD]'}`}
            />
          ))}
        </div>
      </div>

      {/* ── FAQ ── */}
      <div className="bg-[#f5f2ee] py-28 px-12">
        <div className="max-w-6xl mx-auto flex gap-20">
          {/* Left */}
          <div className="w-96 flex-shrink-0">
            <p className="font-script text-[#E8472A] text-4xl mb-3">FAQ</p>
            <h2 className="font-heading font-extrabold text-[#111] leading-tight mb-6" style={{ fontSize: '3rem' }}>
              Frequently<br />Asked<br />Questions
            </h2>
            <p className="text-base text-[#777] leading-relaxed">
              Our publications can provide quality and useful tips and advice for companies on how to
              evaluate SaaS providers and choose the best one for their needs, taking into account
              factors such as price, features and support.
            </p>
          </div>

          {/* Right: accordion */}
          <div className="flex-1">
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className="border-b border-[#DEDAD6]">
                <button
                  className="w-full flex items-center justify-between py-7 text-left gap-4"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                >
                  <span className="font-heading font-bold text-[#111] text-lg">{item.q}</span>
                  <div
                    className={`w-12 h-12 rounded-full bg-[#E8472A] flex items-center justify-center flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                  >
                    <ChevronDown size={22} className="text-white" />
                  </div>
                </button>
                {openFaq === i && (
                  <p className="text-base text-[#666] pb-7 leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TESTIMONIAL ── */}
      <div className="relative py-20 px-8 overflow-hidden bg-[#111]">
        <img
          src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1400"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <p className="text-white/90 font-sans text-base leading-relaxed italic mb-6">
            "Lorem ipsum is simply dummy text of the printing and typesetting industry. Lorem ipsum has been
            the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of
            type and scrambled it to make a type specimen book. It has survived not only five centuries, but
            also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in
            the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently
            with desktop publishing software like Aldus PageMaker including versions. It is a long established
            fact that a reader will be distracted by the readable content of a page when looking at its layout.
            The point of using Lorem Ipsum is that it has a more or less normal distribution of letters, as
            opposed to using 'Content here, content here', making it look like readable English."
          </p>
          <p className="text-white font-sans font-bold text-sm uppercase">Mark, South Everett</p>
        </div>
      </div>

      {/* ── ARTICLES ── */}
      <div className="bg-[#f5f2ee] py-28 px-12">
        <div className="max-w-6xl mx-auto text-center mb-16">
          <p className="font-script text-[#E8472A] text-4xl mb-3">Our Latest Articles</p>
          <h2 className="font-heading text-5xl font-extrabold text-[#111] mb-4">
            Discover Our Latest News And Articles
          </h2>
          <p className="text-[#777] text-lg">
            Discover exciting categories.{' '}
            <span className="text-[#E8472A] font-semibold">Find what you're looking for.</span>
          </p>
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-8 mb-14">
          {ARTICLES.map((article, i) => (
            <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow cursor-pointer">
              <div className="relative h-72">
                <img src={article.img} alt={article.title} className="w-full h-full object-cover" />
                <button className="absolute top-4 right-4 w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Heart size={16} className="text-[#555]" />
                </button>
              </div>
              <div className="p-7">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-[#999]">{article.time}</span>
                  <span className="text-sm border border-[#E8472A] text-[#E8472A] px-3 py-1 rounded-full">{article.category}</span>
                </div>
                <h3 className="font-heading font-bold text-[#111] text-xl mb-5 leading-snug">{article.title}</h3>
                <div className="flex items-center gap-4 pt-5 border-t border-[#F0EDE9]">
                  <div className="w-12 h-12 bg-[#E8E8E8] rounded-full flex items-center justify-center text-sm font-bold text-[#555] flex-shrink-0">
                    {article.author.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm text-[#999]">By <span className="font-semibold text-[#111] italic">{article.author}</span></p>
                    <p className="text-sm text-[#999]">{article.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <button className="bg-[#E8472A] hover:bg-[#C93D22] text-white px-16 py-5 rounded-xl text-base font-semibold transition-colors">
            More blog posts
          </button>
        </div>
      </div>

      <Footer />

      {/* Scroll to top */}
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 w-14 h-14 bg-[#E8472A] hover:bg-[#C93D22] text-white rounded-xl flex items-center justify-center shadow-lg transition-colors z-50"
        >
          <ArrowUp size={22} />
        </button>
      )}
    </div>
  );
};

export default HomePage;
