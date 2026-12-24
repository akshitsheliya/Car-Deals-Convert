import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-ink text-white/80 mt-10 border-t border-white/10">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <img src="/assets/favicon.svg" alt="" className="w-6 h-6" />
            <span className="text-base font-extrabold text-white">
              Car<span className="text-brand">One</span>
            </span>
          </Link>
          <p className="text-xs text-white/60 leading-relaxed">
            India&apos;s new-car discovery portal. Compare specs, check on-road prices and explore authorized dealers.
          </p>
        </div>

        <div>
          <h4 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2.5">Explore</h4>
          <ul className="space-y-1.5 text-xs text-white/75">
            <li><Link to="/new-cars" className="hover:text-white transition-colors">All New Cars</Link></li>
            <li><Link to="/new-launches" className="hover:text-white transition-colors">New Launches</Link></li>
            <li><Link to="/upcoming" className="hover:text-white transition-colors">Upcoming Cars</Link></li>
            <li><Link to="/brands" className="hover:text-white transition-colors">Car Brands</Link></li>
            <li><Link to="/offers" className="hover:text-white transition-colors">Dealer Offers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2.5">Tools &amp; Dealers</h4>
          <ul className="space-y-1.5 text-xs text-white/75">
            <li><Link to="/compare" className="hover:text-white transition-colors">Compare Cars</Link></li>
            <li><Link to="/emi" className="hover:text-white transition-colors">EMI Calculator</Link></li>
            <li><Link to="/dealers" className="hover:text-white transition-colors">Authorized Dealers</Link></li>
            <li><Link to="/saved" className="hover:text-white transition-colors">Saved Cars</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2.5">Company</h4>
          <ul className="space-y-1.5 text-xs text-white/75">
            <li><Link to="/about" className="hover:text-white transition-colors">About CarOne</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-center gap-2 text-[11px] text-white/50">
          <p>© {new Date().getFullYear()} CarOne All rights reserved</p>
        </div>
      </div>
    </footer>
  );
}
