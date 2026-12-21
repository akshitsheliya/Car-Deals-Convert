import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { MapPin, Menu, X, Bookmark } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { to: '/new-cars', label: 'New cars' },
  { to: '/new-launches', label: 'New launches' },
  { to: '/upcoming', label: 'Upcoming' },
  { to: '/offers', label: 'Offers' },
  { to: '/compare', label: 'Compare' },
  { to: '/emi', label: 'EMI calculator' },
  { to: '/dealers', label: 'Dealers' },
];

export default function Header() {
  const { city, setCityModalOpen, favs } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-xl border-b border-line">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="CarOne Home">
          <img src="/assets/favicon.svg" alt="" className="w-7 h-7" />
          <span className="text-lg font-extrabold tracking-tight text-text">
            Car<span className="text-brand">One</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-soft text-brand font-semibold'
                    : 'text-muted hover:text-text hover:bg-surface-2'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-surface hover:border-brand/50 text-xs font-medium text-text transition cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
            <span className="max-w-[95px] truncate">{city}</span>
          </button>

          <NavLink
            to="/saved"
            title="Saved cars"
            className={({ isActive }) =>
              `relative inline-flex items-center justify-center w-9 h-9 rounded-full border transition ${
                isActive
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-surface hover:bg-surface-2 text-muted hover:text-brand'
              }`
            }
          >
            <Bookmark className="w-4 h-4" />
            {favs.size > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                {favs.size}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-line bg-surface hover:bg-surface-2 text-text transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-line bg-surface px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand-soft text-brand font-semibold' : 'text-text hover:bg-surface-2'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
