import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Heart, User, Moon, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);

  const listingMatch = location.pathname.match(/^\/listing\/(.+)/);
  const listingId = listingMatch?.[1] ?? null;

  const NAV = [
    { label: 'Home',    basePath: '/',                href: '/' },
    { label: 'Search',  basePath: '/search',          href: '/search' },
    { label: 'Explore', basePath: '/explore',         href: listingId ? `/explore?listing=${listingId}` : '/explore' },
    { label: 'Host',    basePath: '/host/dashboard',  href: '/host/dashboard' },
  ];

  return (
    <nav className="sticky top-0 z-50 px-6 pt-5 pb-0">
      <div className="bg-white rounded-2xl shadow-md flex items-center justify-between px-10 py-5">

        {/* LOGO */}
        <Link to="/" className="no-underline flex-shrink-0">
          <span className="font-heading font-black text-3xl tracking-tight text-[#111]">
            Stay<em className="text-[#E8472A] not-italic font-black">Ease.</em>
          </span>
        </Link>

        {/* NAV LINKS */}
        <div className="hidden md:flex items-center gap-1">
          {NAV.map(link => {
            const active = location.pathname === link.basePath;
            return (
              <Link
                key={link.label}
                to={link.href}
                className={`flex items-center gap-1 text-base px-5 py-2.5 no-underline transition-colors font-medium ${
                  active
                    ? 'text-[#E8472A] border-b-2 border-[#E8472A]'
                    : 'text-[#333] hover:text-[#E8472A]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-5">
          {/* Filled heart with badge */}
          <button className="relative">
            <Heart size={26} fill="#111" strokeWidth={0} />
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#E8472A] text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
              0
            </span>
          </button>

          <button><User size={26} className="text-[#333]" /></button>
          <button><Moon size={26} className="text-[#333]" /></button>

          {user ? (
            <div className="relative">
              <button
                className="flex items-center gap-2.5 pl-1.5 pr-5 py-2 rounded-full border border-[#E8E8E8] hover:shadow-sm transition-shadow"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div className="w-9 h-9 rounded-full bg-[#E8472A] flex items-center justify-center text-white text-sm font-bold">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="text-base font-medium text-[#111]">{user.name.split(' ')[0]}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-[#E8E8E8] rounded-xl shadow-lg overflow-hidden z-50">
                  <Link to="/profile" className="block px-4 py-3 text-sm text-[#444] hover:bg-[#F5F5F5] no-underline" onClick={() => setProfileOpen(false)}>My Profile</Link>
                  <Link to="/profile" className="block px-4 py-3 text-sm text-[#444] hover:bg-[#F5F5F5] no-underline" onClick={() => setProfileOpen(false)}>My Trips</Link>
                  <Link to="/host/dashboard" className="block px-4 py-3 text-sm text-[#444] hover:bg-[#F5F5F5] no-underline" onClick={() => setProfileOpen(false)}>Host Dashboard</Link>
                  <Link to="/messages" className="block px-4 py-3 text-sm text-[#444] hover:bg-[#F5F5F5] no-underline" onClick={() => setProfileOpen(false)}>Messages</Link>
                  <Link to="/wishlist" className="block px-4 py-3 text-sm text-[#444] hover:bg-[#F5F5F5] no-underline" onClick={() => setProfileOpen(false)}>Wishlist</Link>
                  <hr className="border-[#E8E8E8]" />
                  <button className="w-full text-left px-4 py-3 text-sm text-[#E8472A] hover:bg-[#F5F5F5]"
                    onClick={() => { logout(); setProfileOpen(false); navigate('/login'); }}>
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {/* Add Listing pill */}
          <button
            onClick={() => navigate('/host/create-listing')}
            className="flex items-center gap-2 bg-[#E8472A] hover:bg-[#C93D22] text-white rounded-full pl-2 pr-7 py-3 text-base font-semibold transition-colors"
          >
            <Plus size={20} className="text-white" />
            Add Listing
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
