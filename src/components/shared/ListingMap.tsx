import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { Listing } from '../../types';

// Custom price-badge marker (no image asset needed)
const priceIcon = (price: number, isMain = false) =>
  L.divIcon({
    className: '',
    html: `
      <div style="
        position: relative;
        display: inline-block;
      ">
        <div style="
          background: ${isMain ? '#E8472A' : '#111'};
          color: white;
          padding: ${isMain ? '8px 16px' : '6px 12px'};
          border-radius: 24px;
          font-family: sans-serif;
          font-weight: 700;
          font-size: ${isMain ? '15px' : '13px'};
          white-space: nowrap;
          box-shadow: 0 4px 16px rgba(0,0,0,0.25);
          border: 2.5px solid white;
          cursor: pointer;
        ">$${price}</div>
        <div style="
          width: 0; height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 8px solid ${isMain ? '#E8472A' : '#111'};
          margin: 0 auto;
        "></div>
      </div>`,
    iconAnchor: [isMain ? 40 : 30, isMain ? 40 : 34],
    popupAnchor: [0, -40],
  });

interface ListingMapProps {
  listing: Listing;
  nearby?: Listing[];
}

const ListingMap: React.FC<ListingMapProps> = ({ listing, nearby = [] }) => {
  const { lat, lng } = listing.location;

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      style={{ width: '100%', height: '420px', borderRadius: '16px', zIndex: 0 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {/* Current listing — red badge */}
      <Marker position={[lat, lng]} icon={priceIcon(listing.price, true)}>
        <Popup>
          <div style={{ minWidth: 200 }}>
            <img
              src={listing.images[0]}
              alt=""
              style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }}
            />
            <strong style={{ fontSize: 13, display: 'block', marginBottom: 3 }}>{listing.title}</strong>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#E8472A', fontWeight: 700, fontSize: 14 }}>${listing.price}<span style={{ color: '#888', fontWeight: 400, fontSize: 12 }}>/night</span></span>
              <span style={{ fontSize: 11, color: '#888' }}>★ {listing.rating}</span>
            </div>
          </div>
        </Popup>
      </Marker>

      {/* Nearby listings — dark badges */}
      {nearby.map(l => (
        <Marker key={l.id} position={[l.location.lat, l.location.lng]} icon={priceIcon(l.price)}>
          <Popup>
            <div style={{ minWidth: 180 }}>
              <img
                src={l.images[0]}
                alt=""
                style={{ width: '100%', height: 80, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }}
              />
              <strong style={{ fontSize: 12, display: 'block', marginBottom: 3 }}>{l.title}</strong>
              <span style={{ color: '#E8472A', fontWeight: 700, fontSize: 13 }}>${l.price}<span style={{ color: '#888', fontWeight: 400, fontSize: 11 }}>/night</span></span>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default ListingMap;
