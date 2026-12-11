import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-ink text-white/80 mt-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 mb-3">
            <img src="/assets/favicon.svg" alt="" className="w-7 h-7" />
            <span className="text-xl font-extrabold text-white">
              Cars<span className="text-brand">One</span>
            </span>
          </Link>
          <p className="text-sm text-white/60 leading-relaxed">
            India&apos;s straightforward new-car discovery portal. Compare specs, check on-road prices and connect with authorised dealers.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/new-cars" className="hover:text-white transition-colors">All New Cars</Link></li>
            <li><Link to="/new-launches" className="hover:text-white transition-colors">New Launches</Link></li>
            <li><Link to="/upcoming" className="hover:text-white transition-colors">Upcoming Cars</Link></li>
            <li><Link to="/brands" className="hover:text-white transition-colors">Car Brands</Link></li>
            <li><Link to="/offers" className="hover:text-white transition-colors">Dealer Offers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Tools & Dealers</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/compare" className="hover:text-white transition-colors">Compare Cars</Link></li>
            <li><Link to="/emi" className="hover:text-white transition-colors">EMI Calculator</Link></li>
            <li><Link to="/dealers" className="hover:text-white transition-colors">Authorised Dealers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-white transition-colors">About CarsOne</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {new Date().getFullYear()} CarsOne. Sample catalogue data for demonstration; final prices are set by authorised dealers.</p>
          <p>Car photos from Wikimedia Commons under CC licences.</p>
        </div>
      </div>
    </footer>
  );
}
