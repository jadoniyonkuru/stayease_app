import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, SlidersHorizontal, Heart, Star, MapPin, X, Grid2X2, AlignJustify } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import { mockListings } from '../data/mockData';
import { useWishlist } from '../context/WishlistContext';
import { useNotification } from '../context/NotificationContext';
import { getActiveListings } from '../services/storage';
import type { Listing } from '../types';

// ─── TYPE → SVG ICON PATH ────────────────────────────────────────────────────

const TYPE_ICON: Record<string, string> = {
  apartment: `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
  house:     `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
  villa:     `<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1c2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1c2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>`,
  cabin:     `<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3A1 1 0 0 1 15.2 9H15l3 3.3a1 1 0 0 1-.7 1.7H17z"/><path d="M12 22v-3"/>`,
  beachfront:`<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>`,
  eco:       `<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>`,
  studio:    `<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>`,
  default:   `<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>`,
};

// Teardrop pin marker — pointed at the bottom, icon centred in the round head
const makeTypeIcon = (type: string, active = false) => {
  const iconPath = TYPE_ICON[type] ?? TYPE_ICON.default;
  const bg       = active ? '#C93D22' : '#E8472A';
  const scale    = active ? 1.15 : 1;
  // Pin dimensions (before scale): 44 wide × 56 tall, tip at bottom-centre
  return L.divIcon({
    className: '',
    html: `
      <div style="transform:scale(${scale});transform-origin:bottom center;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.4));">
        <svg xmlns="http://www.w3.org/2000/svg" width="44" height="56" viewBox="0 0 44 56">
          <!-- Teardrop body -->
          <path d="M22 0 C9.85 0 0 9.85 0 22 C0 38.5 22 56 22 56 C22 56 44 38.5 44 22 C44 9.85 34.15 0 22 0Z"
            fill="${bg}" />
          <!-- White border ring -->
          <path d="M22 3 C11.51 3 3 11.51 3 22 C3 37.2 22 53 22 53 C22 53 41 37.2 41 22 C41 11.51 32.49 3 22 3Z"
            fill="none" stroke="white" stroke-width="2.5" />
          <!-- Property-type icon centred in the head (top circle ~0–40) -->
          <g transform="translate(10, 10)">
            <svg width="24" height="24" viewBox="0 0 24 24"
              fill="none" stroke="white" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              ${iconPath}
            </svg>
          </g>
        </svg>
      </div>`,
    iconSize:   [44, 56],
    iconAnchor: [22, 56],      // tip of the pin
    popupAnchor:[0, -58],
  });
};

// ─── AUTO FIT ALL MARKERS ─────────────────────────────────────────────────────

const FitBounds: React.FC<{ listings: Listing[] }> = ({ listings }) => {
  const map = useMap();
  useEffect(() => {
    if (!listings.length) return;
    const bounds = L.latLngBounds(listings.map(l => [l.location.lat, l.location.lng]));
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
  }, [listings.length]); // eslint-disable-line
  return null;
};

// ─── FOCUS A SPECIFIC LISTING ────────────────────────────────────────────────

const FocusListing: React.FC<{ listing: Listing }> = ({ listing }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([listing.location.lat, listing.location.lng], 14, { animate: true });
  }, [listing.id]); // eslint-disable-line
  return null;
};

// ─── CAPTURE MAP REF FOR PAN CONTROL ─────────────────────────────────────────

const MapRef: React.FC<{ onMap: (m: L.Map) => void }> = ({ onMap }) => {
  const map = useMap();
  useEffect(() => { onMap(map); }, []); // eslint-disable-line
  return null;
};

// ─── PROPERTY TYPES ───────────────────────────────────────────────────────────
const TYPES = ['apartment', 'house', 'villa', 'cabin', 'beachfront', 'eco'] as const;

// ─── EXPLORE PAGE ─────────────────────────────────────────────────────────────
const ExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isInWishlist, toggle } = useWishlist();
  const { notify } = useNotification();

  const allListings = useMemo<Listing[]>(
    () => [...mockListings, ...getActiveListings()],
    []
  );

  const focusListingId = searchParams.get('listing');
  const focusedListing = focusListingId
    ? allListings.find(l => l.id === focusListingId) ?? null
    : null;

  const mapRef = useRef<L.Map | null>(null);

  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(focusListingId);

  const maxPossible = Math.max(...allListings.map(l => l.price), 1000);

  const filtered = useMemo(() => allListings.filter(l => {
    if (query && !l.title.toLowerCase().includes(query.toLowerCase()) &&
        !l.location.city.toLowerCase().includes(query.toLowerCase())) return false;
    if (l.price < minPrice || l.price > maxPrice) return false;
    if (selectedTypes.length && !selectedTypes.includes(l.type)) return false;
    return true;
  }), [allListings, query, minPrice, maxPrice, selectedTypes]);

  const toggleType = (t: string) =>
    setSelectedTypes(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">

        {/* ══ PANEL 1: FILTER SIDEBAR (collapsible) ══ */}
        <div className={`flex-shrink-0 bg-white border-r border-[#E8E8E8] overflow-y-auto transition-all duration-300 ${showFilters ? 'w-72' : 'w-0 overflow-hidden'}`}>
          <div className="px-5 py-5">
            {/* Price Filter */}
            <h3 className="font-heading font-bold text-lg text-[#111] mb-1">Price Filter</h3>
            <p className="text-sm text-[#888] mb-4">Select min and max price range</p>
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-[#111] text-white text-xs font-bold px-3 py-1.5 rounded-lg">${minPrice}</span>
              <span className="bg-[#111] text-white text-xs font-bold px-3 py-1.5 rounded-lg">${maxPrice}</span>
              <span className="text-xs text-[#888] ml-auto">${maxPossible}</span>
            </div>
            {/* Dual range slider */}
            <div className="relative h-6 mb-6">
              <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-[#E8E8E8] rounded-full -translate-y-1/2" />
              <div
                className="absolute top-1/2 h-1.5 bg-[#E8472A] rounded-full -translate-y-1/2"
                style={{ left: `${(minPrice / maxPossible) * 100}%`, right: `${100 - (maxPrice / maxPossible) * 100}%` }}
              />
              <input type="range" min={0} max={maxPossible} step={10} value={minPrice}
                onChange={e => setMinPrice(Math.min(+e.target.value, maxPrice - 10))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer" style={{ zIndex: 2 }} />
              <input type="range" min={0} max={maxPossible} step={10} value={maxPrice}
                onChange={e => setMaxPrice(Math.max(+e.target.value, minPrice + 10))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer" style={{ zIndex: 3 }} />
              <div className="absolute top-1/2 w-4 h-4 bg-[#E8472A] border-2 border-white rounded-full shadow -translate-y-1/2 -translate-x-1/2 pointer-events-none" style={{ left: `${(minPrice / maxPossible) * 100}%`, zIndex: 4 }} />
              <div className="absolute top-1/2 w-4 h-4 bg-[#E8472A] border-2 border-white rounded-full shadow -translate-y-1/2 -translate-x-1/2 pointer-events-none" style={{ left: `${(maxPrice / maxPossible) * 100}%`, zIndex: 4 }} />
            </div>

            <hr className="border-[#E8E8E8] mb-5" />

            {/* Categories */}
            <h3 className="font-heading font-bold text-lg text-[#111] mb-1">Categories</h3>
            <p className="text-sm text-[#888] mb-4">Filter by property type</p>
            <div className="space-y-3">
              {TYPES.map(t => {
                const count = allListings.filter(l => l.type === t).length;
                const checked = selectedTypes.includes(t);
                return (
                  <label key={t} className="flex items-center gap-3 cursor-pointer group">
                    <div
                      onClick={() => toggleType(t)}
                      className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors flex-shrink-0 ${checked ? 'bg-[#E8472A] border-[#E8472A]' : 'border-[#CCC] group-hover:border-[#E8472A]'}`}
                    >
                      {checked && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <span className="text-sm text-[#333] capitalize flex-1">{t}</span>
                    <span className="text-sm text-[#888]">({count})</span>
                  </label>
                );
              })}
            </div>
            {selectedTypes.length > 0 && (
              <button onClick={() => setSelectedTypes([])} className="mt-4 text-xs text-[#E8472A] font-medium hover:underline">
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* ══ PANEL 2: LISTINGS (always visible) ══ */}
        <div className="w-[380px] flex-shrink-0 flex flex-col border-r border-[#E8E8E8] bg-white">
          {/* Search + count bar */}
          <div className="px-4 py-3 border-b border-[#E8E8E8]">
            <div className="relative mb-2.5">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]" />
              <input
                value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search city or listing…"
                className="w-full pl-9 pr-8 py-2 border border-[#E8E8E8] rounded-xl text-sm outline-none focus:border-[#E8472A] bg-[#F9F9F9]"
              />
              {query && (
                <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888]"><X size={13} /></button>
              )}
            </div>
            <p className="text-sm text-[#555]">
              All <span className="font-bold text-[#111]">{filtered.length}</span> listings found
            </p>
          </div>

          {/* Scrollable listing cards */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {filtered.map(l => (
              <div
                key={l.id}
                onMouseEnter={() => setActiveId(l.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => navigate(`/listing/${l.id}`)}
                className={`bg-white border-2 rounded-xl overflow-hidden cursor-pointer transition-all ${activeId === l.id ? 'border-[#E8472A] shadow-md' : 'border-[#E8E8E8] hover:border-[#E8472A]/50 hover:shadow-sm'}`}
              >
                <div className="flex">
                  <div className="relative w-32 flex-shrink-0">
                    <img src={l.images[0]} alt={l.title} className="w-full h-full object-cover" />
                    {l.isSuperhost && (
                      <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">★ Featured</span>
                    )}
                  </div>
                  <div className="flex-1 p-3 min-w-0">
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h3 className="text-sm font-semibold text-[#111] leading-snug line-clamp-2 flex-1">{l.title}</h3>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          const nowSaved = toggle(l.id);
                          notify(nowSaved ? 'Added to wishlist' : 'Removed from wishlist', 'success');
                        }}
                        className="w-6 h-6 rounded-full border border-[#E8E8E8] flex items-center justify-center flex-shrink-0 hover:border-[#E8472A]"
                      >
                        <Heart size={11} className={isInWishlist(l.id) ? 'fill-[#E8472A] text-[#E8472A]' : 'text-[#888]'} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#E8472A] font-semibold mb-1">
                      <Star size={10} className="fill-[#E8472A]" />
                      ({l.rating}) <span className="text-[#888] font-normal">{l.reviewCount.toLocaleString()} reviews</span>
                    </div>
                    <p className="text-sm font-bold text-[#111] mb-0.5">{l.title.split(' ').slice(0, 3).join(' ')}</p>
                    <div className="flex items-center gap-1 text-xs text-[#888] mb-1.5">
                      <MapPin size={10} /> {l.location.city}, {l.location.country}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#E8472A]">${l.price}<span className="text-[#888] font-normal">/night</span></span>
                      <span className="text-[10px] bg-[#F5F5F5] text-[#888] px-2 py-0.5 rounded-full capitalize">{l.type}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-12 text-[#888]">
                <MapPin size={32} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm mb-2">No listings match your filters.</p>
                <button onClick={() => { setQuery(''); setMinPrice(0); setMaxPrice(maxPossible); setSelectedTypes([]); }}
                  className="text-sm text-[#E8472A] font-medium hover:underline">Reset all</button>
              </div>
            )}
          </div>
        </div>

        {/* ══ PANEL 3: MAP ══ */}
        <div className="flex-1 relative">
          {/* Hide / Show filters button */}
          <button
            onClick={() => setShowFilters(v => !v)}
            className="absolute top-4 left-4 z-[1000] flex items-center gap-2 bg-[#E8472A] text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-lg hover:bg-[#C93D22] transition-colors"
          >
            <SlidersHorizontal size={15} />
            {showFilters ? 'Hide filters' : 'Show filters'}
          </button>

          {/* ── PAN / ZOOM CONTROL ── */}
          {(() => {
            const circStyle: React.CSSProperties = {
              width: 40, height: 40, borderRadius: '50%',
              background: 'white', border: 'none',
              boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
              cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 16, color: '#555', fontWeight: 500,
              transition: 'box-shadow 0.15s',
            };
            return (
              <div className="absolute bottom-8 right-4 z-[1000]" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {/* Grid: 2 cols × 3 rows */}
                <div style={{ display: 'grid', gridTemplateColumns: '40px 40px', gap: 6 }}>
                  <button style={circStyle} onClick={() => mapRef.current?.panBy([0, -100])} title="Pan up">∧</button>
                  <button style={circStyle} onClick={() => mapRef.current?.zoomIn()}          title="Zoom in">+</button>
                  <button style={circStyle} onClick={() => mapRef.current?.panBy([-100, 0])} title="Pan left">‹</button>
                  <button style={circStyle} onClick={() => mapRef.current?.panBy([100, 0])}  title="Pan right">›</button>
                  <button style={circStyle} onClick={() => mapRef.current?.panBy([0, 100])}  title="Pan down">∨</button>
                  <button style={circStyle} onClick={() => mapRef.current?.zoomOut()}         title="Zoom out">−</button>
                </div>
                {/* Compass / reset button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    style={{ ...circStyle, background: 'white' }}
                    onClick={() => {
                      if (!mapRef.current) return;
                      const bounds = L.latLngBounds(filtered.map(l => [l.location.lat, l.location.lng]));
                      mapRef.current.fitBounds(bounds, { padding: [60, 60] });
                    }}
                    title="Fit all markers"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
                    </svg>
                  </button>
                </div>
              </div>
            );
          })()}

          <MapContainer
            center={[20, 0]}
            zoom={2}
            style={{ width: '100%', height: '100%' }}
            scrollWheelZoom
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              maxZoom={19}
            />

            <MapRef onMap={m => { mapRef.current = m; }} />

            {focusedListing
              ? <FocusListing listing={focusedListing} />
              : <FitBounds listings={filtered} />}

            {filtered.map(l => (
              <Marker
                key={l.id}
                position={[l.location.lat, l.location.lng]}
                icon={makeTypeIcon(l.type, activeId === l.id)}
                eventHandlers={{
                  mouseover: () => setActiveId(l.id),
                  mouseout: () => setActiveId(null),
                }}
              >
                <Popup>
                  <div style={{ minWidth: 200, cursor: 'pointer' }} onClick={() => navigate(`/listing/${l.id}`)}>
                    <img src={l.images[0]} alt="" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8, marginBottom: 8, display: 'block' }} />
                    <strong style={{ fontSize: 13, display: 'block', marginBottom: 3, color: '#111' }}>{l.title}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                      <span style={{ color: '#E8472A', fontSize: 11 }}>★</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#111' }}>{l.rating}</span>
                      <span style={{ fontSize: 11, color: '#888' }}>· {l.reviewCount.toLocaleString()} reviews</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: '#888' }}>📍 {l.location.city}, {l.location.country}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#E8472A', fontWeight: 700, fontSize: 14 }}>
                        ${l.price}<span style={{ color: '#888', fontWeight: 400, fontSize: 11 }}>/night</span>
                      </span>
                      <span style={{ fontSize: 10, background: '#F5F5F5', color: '#888', padding: '2px 8px', borderRadius: 20, textTransform: 'capitalize' }}>{l.type}</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default ExplorePage;
