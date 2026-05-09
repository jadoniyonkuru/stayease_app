import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, LayoutGrid, List, ChevronDown, Check, Star } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import ListingCard from '../components/shared/ListingCard';
import { mockListings } from '../data/mockData';
import { getActiveListings } from '../services/storage';
import type { Listing } from '../types';

const PROPERTY_TYPES = ['Entire Home', 'Apartment', 'Private Room', 'Villa / Cabin', 'Beachfront', 'Eco / Camping'];
const AMENITIES = ['WiFi', 'Pool', 'Parking', 'Kitchen', 'AC', 'Pet friendly', 'Gym', 'Washer'];
const SORT_OPTIONS = ['Recommended', 'Price: Low to High', 'Price: High to Low', 'Top Rated', 'Newest'];

const TYPE_MAP: Record<string, string[]> = {
  'Entire Home': ['house'],
  'Apartment': ['apartment'],
  'Private Room': ['private_room'],
  'Villa / Cabin': ['villa', 'cabin'],
  'Beachfront': ['beachfront'],
  'Eco / Camping': ['eco'],
};

const matchesType = (listing: Listing, type: string): boolean => {
  if (type === 'Beachfront') {
    return listing.type === 'beachfront' || listing.tags.some(t => t.toLowerCase() === 'beachfront');
  }
  return (TYPE_MAP[type] ?? []).includes(listing.type);
};

const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const allListings = useMemo(() => [...mockListings, ...getActiveListings()], []);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState('Recommended');
  const [searchQuery, setSearchQuery] = useState(() => params.get('q') ?? '');
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(1000);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [instantBook, setInstantBook] = useState<boolean | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);

  const toggleType = (t: string) =>
    setSelectedTypes(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);
  const toggleAmenity = (a: string) =>
    setSelectedAmenities(p => p.includes(a) ? p.filter(x => x !== a) : [...p, a]);
  const toggleInstantBook = (val: boolean) =>
    setInstantBook(prev => prev === val ? null : val);

  const filtered = useMemo(() => {
    let result = [...allListings];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        l =>
          l.title.toLowerCase().includes(q) ||
          l.location.city.toLowerCase().includes(q) ||
          l.location.country.toLowerCase().includes(q)
      );
    }

    result = result.filter(l => l.price >= priceMin && l.price <= priceMax);

    if (selectedTypes.length > 0) {
      result = result.filter(l => selectedTypes.some(t => matchesType(l, t)));
    }

    if (selectedAmenities.length > 0) {
      result = result.filter(l =>
        selectedAmenities.every(a => l.amenities.includes(a))
      );
    }

    if (instantBook !== null) {
      result = result.filter(l => l.isInstantBook === instantBook);
    }

    if (minRating !== null) {
      result = result.filter(l => l.rating >= minRating);
    }

    if (sortBy === 'Price: Low to High') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'Price: High to Low') result.sort((a, b) => b.price - a.price);
    else if (sortBy === 'Top Rated') result.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'Newest') result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

    return result;
  }, [searchQuery, priceMin, priceMax, selectedTypes, selectedAmenities, instantBook, minRating, sortBy, allListings]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* SEARCH BAR */}
      <div className="flex items-stretch border-b border-[#E8E8E8] bg-white">
        <div className="flex-[2] flex items-center gap-3 px-5 py-3.5 border-r border-[#E8E8E8] cursor-pointer hover:bg-[#F5F5F5] transition-colors">
          <Search size={18} className="text-[#888]" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="City, country, or listing name..."
            className="text-sm text-[#222] outline-none bg-transparent flex-1"
          />
        </div>
        <div className="flex items-center gap-2 px-5 py-3.5 border-r border-[#E8E8E8] cursor-pointer hover:bg-[#F5F5F5] transition-colors text-sm text-[#444]">
          0.5 km <ChevronDown size={14} className="text-[#888]" />
          <div className="w-px h-4 bg-[#E8E8E8] mx-1" />
          <MapPin size={14} className="text-[#888]" />
        </div>
        <div className="flex-[1.5] flex items-center gap-2 px-5 py-3.5 border-r border-[#E8E8E8] cursor-pointer hover:bg-[#F5F5F5] transition-colors text-sm text-[#888]">
          <MapPin size={15} /> Select Location <ChevronDown size={14} className="ml-auto" />
        </div>
        <div className="flex items-center gap-2 px-5 py-3.5 cursor-pointer hover:bg-[#F5F5F5] transition-colors text-sm text-[#888]">
          <SlidersHorizontal size={15} /> All Categories <ChevronDown size={14} className="ml-auto" />
        </div>
      </div>

      <div className="flex flex-1">
        {/* SIDEBAR */}
        <div className="w-72 flex-shrink-0 border-r border-[#E8E8E8] bg-white p-5 overflow-y-auto">

          {/* PRICE */}
          <div className="mb-6 pb-6 border-b border-[#E8E8E8]">
            <h3 className="text-base font-semibold text-[#111] mb-1">Price Filter</h3>
            <p className="text-xs text-[#888] mb-4">Select min and max price range</p>
            <div className="flex gap-2 mb-3">
              <div className="bg-[#111] text-white text-xs font-medium px-3 py-1.5 rounded-md">${priceMin}</div>
              <div className="bg-[#111] text-white text-xs font-medium px-3 py-1.5 rounded-md">${priceMax}</div>
              <div className="bg-[#F5F5F5] text-[#444] text-xs font-medium px-3 py-1.5 rounded-md">$1,000</div>
            </div>
            <div className="relative h-5 flex items-center mb-1">
              <div className="absolute w-full h-1.5 bg-[#E8E8E8] rounded-full" />
              <div
                className="absolute h-1.5 bg-[#E8472A] rounded-full"
                style={{ left: `${(priceMin / 1000) * 100}%`, right: `${100 - (priceMax / 1000) * 100}%` }}
              />
              <input
                type="range" min={0} max={1000} value={priceMin}
                onChange={e => setPriceMin(Math.min(+e.target.value, priceMax - 10))}
                className="absolute w-full opacity-0 cursor-pointer h-5"
              />
              <input
                type="range" min={0} max={1000} value={priceMax}
                onChange={e => setPriceMax(Math.max(+e.target.value, priceMin + 10))}
                className="absolute w-full opacity-0 cursor-pointer h-5"
              />
            </div>
            <div className="flex justify-between text-[10px] text-[#888]"><span>$0</span><span>$500</span><span>$1,000</span></div>
          </div>

          {/* PROPERTY TYPE */}
          <div className="mb-6 pb-6 border-b border-[#E8E8E8]">
            <h3 className="text-base font-semibold text-[#111] mb-1">Property Type</h3>
            <p className="text-xs text-[#888] mb-3">Filter by type of accommodation</p>
            <div className="flex flex-col gap-2.5">
              {PROPERTY_TYPES.map(type => {
                const count = allListings.filter(l => matchesType(l, type)).length;
                return (
                  <button key={type} onClick={() => toggleType(type)} className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedTypes.includes(type) ? 'bg-[#E8472A] border-[#E8472A]' : 'border-[#E8E8E8]'}`}>
                        {selectedTypes.includes(type) && <Check size={12} className="text-white" />}
                      </div>
                      <span className={`text-sm ${selectedTypes.includes(type) ? 'font-medium text-[#111]' : 'text-[#444]'}`}>{type}</span>
                    </div>
                    <span className="text-xs text-[#888]">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RATINGS */}
          <div className="mb-6 pb-6 border-b border-[#E8E8E8]">
            <h3 className="text-base font-semibold text-[#111] mb-1">Guest Rating</h3>
            <p className="text-xs text-[#888] mb-3">Filter by review score</p>
            {[5, 4, 3].map(r => {
              const count = mockListings.filter(l => l.rating >= r).length;
              const active = minRating === r;
              return (
                <button
                  key={r}
                  onClick={() => setMinRating(active ? null : r)}
                  className={`flex items-center justify-between w-full mb-2 cursor-pointer ${active ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} className={i < r ? 'fill-[#E8472A] text-[#E8472A]' : 'fill-[#DDD] text-[#DDD]'} />
                    ))}
                    <span className={`text-xs ml-1 ${active ? 'font-semibold text-[#E8472A]' : 'text-[#444]'}`}>{r === 5 ? '5.0' : `${r}.0+`}</span>
                  </div>
                  <span className="text-xs text-[#888]">({count})</span>
                </button>
              );
            })}
          </div>

          {/* AMENITIES */}
          <div className="mb-6 pb-6 border-b border-[#E8E8E8]">
            <h3 className="text-base font-semibold text-[#111] mb-1">Amenities</h3>
            <p className="text-xs text-[#888] mb-3">Must-have features</p>
            <div className="grid grid-cols-2 gap-2">
              {AMENITIES.map(a => (
                <button key={a} onClick={() => toggleAmenity(a)} className="flex items-center gap-2 cursor-pointer">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedAmenities.includes(a) ? 'bg-[#E8472A] border-[#E8472A]' : 'border-[#E8E8E8]'}`}>
                    {selectedAmenities.includes(a) && <Check size={12} className="text-white" />}
                  </div>
                  <span className="text-sm text-[#444]">{a}</span>
                </button>
              ))}
            </div>
          </div>

          {/* BOOKING TYPE */}
          <div>
            <h3 className="text-base font-semibold text-[#111] mb-1">Booking Type</h3>
            <p className="text-xs text-[#888] mb-3">How you want to book</p>
            {[
              { label: 'Instant Book', count: allListings.filter(l => l.isInstantBook).length, val: true },
              { label: 'Request to Book', count: allListings.filter(l => !l.isInstantBook).length, val: false },
            ].map(opt => (
              <button key={opt.label} onClick={() => toggleInstantBook(opt.val)} className="flex items-center justify-between w-full mb-2.5 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${instantBook === opt.val ? 'bg-[#E8472A] border-[#E8472A]' : 'border-[#E8E8E8]'}`}>
                    {instantBook === opt.val && <Check size={12} className="text-white" />}
                  </div>
                  <span className={`text-sm ${instantBook === opt.val ? 'font-medium text-[#111]' : 'text-[#444]'}`}>{opt.label}</span>
                </div>
                <span className="text-xs text-[#888]">({opt.count})</span>
              </button>
            ))}
          </div>

          {/* RESET */}
          {(selectedTypes.length > 0 || selectedAmenities.length > 0 || instantBook !== null || minRating !== null || searchQuery || priceMin > 0 || priceMax < 1000) && (
            <button
              onClick={() => {
                setSelectedTypes([]); setSelectedAmenities([]); setInstantBook(null);
                setMinRating(null); setSearchQuery(''); setPriceMin(0); setPriceMax(1000);
              }}
              className="mt-5 w-full text-sm text-[#E8472A] border border-[#E8472A] rounded-lg py-2 hover:bg-[#FEF0EE] transition-colors font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* RESULTS */}
        <div className="flex-1 p-5 bg-[#F9F9F9]">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-[#888]">
              <strong className="text-[#111] font-semibold">{filtered.length}</strong> listing{filtered.length !== 1 ? 's' : ''} found
            </p>
            <div className="flex gap-1">
              <button onClick={() => setViewMode('grid')} className={`w-9 h-9 border rounded-md flex items-center justify-center transition-colors ${viewMode === 'grid' ? 'bg-[#111] text-white border-[#111]' : 'bg-white text-[#888] border-[#E8E8E8]'}`}><LayoutGrid size={16} /></button>
              <button onClick={() => setViewMode('list')} className={`w-9 h-9 border rounded-md flex items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-[#111] text-white border-[#111]' : 'bg-white text-[#888] border-[#E8E8E8]'}`}><List size={16} /></button>
            </div>
          </div>

          {/* SORT */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span className="text-xs text-[#888]">Sort by:</span>
            {SORT_OPTIONS.map(opt => (
              <button key={opt} onClick={() => setSortBy(opt)} className={`text-xs px-3.5 py-1.5 rounded-full border transition-colors font-sans ${sortBy === opt ? 'bg-[#E8472A] text-white border-[#E8472A]' : 'bg-white text-[#444] border-[#E8E8E8] hover:bg-[#F5F5F5]'}`}>{opt}</button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mb-4">
                <Search size={24} className="text-[#888]" />
              </div>
              <h3 className="font-heading text-lg font-bold text-[#111] mb-2">No listings found</h3>
              <p className="text-sm text-[#888] mb-4">Try adjusting your filters or search query.</p>
              <button
                onClick={() => { setSelectedTypes([]); setSelectedAmenities([]); setInstantBook(null); setMinRating(null); setSearchQuery(''); setPriceMin(0); setPriceMax(1000); }}
                className="text-sm text-[#E8472A] font-medium hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : viewMode === 'list' ? (
            filtered.map(l => (
              <div key={l.id} onClick={() => navigate(`/listing/${l.id}`)} className="cursor-pointer">
                <ListingCard listing={l} variant="horizontal" />
              </div>
            ))
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filtered.map(l => (
                <div key={l.id} onClick={() => navigate(`/listing/${l.id}`)} className="cursor-pointer">
                  <ListingCard listing={l} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
