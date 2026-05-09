import React from 'react';
import { MapPin, Phone, Mail, ChevronRight } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="bg-[#111111] text-white">
    <div className="max-w-6xl mx-auto px-8 py-32 grid grid-cols-3 gap-20">

      {/* Col 1 – Get In Touch */}
      <div>
        <h3 className="font-heading font-bold text-lg mb-4">Get In Touch</h3>
        <p className="text-sm text-white/55 mb-6 leading-relaxed">
          Join our newsletter and receive the best job openings of the week, right on your inbox.
        </p>
        <div className="border border-white/20 rounded-xl p-4 mb-6">
          <p className="text-sm text-white/45 mb-2">Join our Whatsapp:</p>
          <div className="flex items-center gap-2 text-white">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-[#25D366]">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.117.549 4.1 1.514 5.828L.057 23.886a.5.5 0 0 0 .612.612l6.058-1.457A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.92 0-3.72-.508-5.27-1.394l-.378-.218-3.917.942.942-3.916-.218-.378A9.96 9.96 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
            </svg>
            <span className="font-semibold text-sm">(123) 456-7890</span>
          </div>
        </div>
        <p className="font-bold text-sm text-white mb-0.5">Want to join StayEase?</p>
        <p className="font-bold text-sm text-white mb-2">Write us !</p>
        <p className="text-sm text-white/55">support@StayEase.com</p>
      </div>

      {/* Col 2 – Stay Connect */}
      <div>
        <h3 className="font-heading font-bold text-lg mb-4">Stay Connect</h3>
        <div className="flex items-start gap-3 mb-4 text-white/65 text-sm">
          <MapPin size={16} className="flex-shrink-0 mt-0.5" />
          <span>1123 Fictional St, San Francisco, CA 94103</span>
        </div>
        <div className="flex items-center gap-3 mb-3 text-white/65 text-sm">
          <Phone size={16} className="flex-shrink-0" />
          <span>(123) 456-7890</span>
        </div>
        <div className="flex items-center gap-3 text-white/65 text-sm">
          <Mail size={16} className="flex-shrink-0" />
          <span>support@StayEase.com</span>
        </div>
      </div>

      {/* Col 3 – Get In Touch + Social */}
      <div>
        <h3 className="font-heading font-bold text-lg mb-4">Get In Touch</h3>
        <div className="flex items-center mb-7">
          <input
            placeholder="name@example.com"
            className="flex-1 bg-white/10 border border-white/20 rounded-l-full px-5 py-3 text-sm text-white placeholder-white/40 outline-none"
          />
          <button className="w-11 h-11 bg-[#E8472A] hover:bg-[#C93D22] rounded-full flex items-center justify-center flex-shrink-0 -ml-px transition-colors">
            <ChevronRight size={18} className="text-white" />
          </button>
        </div>
        <h4 className="font-heading font-bold text-sm mb-3">Follow the location</h4>
        <div className="flex gap-2.5">
          {/* Instagram */}
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-white/65">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
            </svg>
          </button>
          {/* Twitter / X */}
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white/65">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </button>
          {/* Globe */}
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-white/65">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </button>
          {/* Facebook */}
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white/65">
              <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
            </svg>
          </button>
          {/* WhatsApp */}
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white/65">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.117.549 4.1 1.514 5.828L.057 23.886a.5.5 0 0 0 .612.612l6.058-1.457A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.92 0-3.72-.508-5.27-1.394l-.378-.218-3.917.942.942-3.916-.218-.378A9.96 9.96 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    {/* Bottom bar */}
    <div className="border-t border-white/10">
      <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <MapPin size={14} className="text-[#E8472A]" />
          <span className="font-heading font-bold text-xl">
            Stay <span className="text-[#E8472A]">Ease.</span>
          </span>
        </div>
        <p className="text-xs text-white/35">© 2026 StayEase - All Rights Reserved- All Rights Reserved</p>
        <div className="flex items-center gap-3 text-xs text-white/55">
          <a href="#" className="hover:text-white transition-colors no-underline">Privacy</a>
          <span className="text-white/25">/</span>
          <a href="#" className="hover:text-white transition-colors no-underline">Sitemap</a>
          <span className="text-white/25">/</span>
          <a href="#" className="hover:text-white transition-colors no-underline">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
