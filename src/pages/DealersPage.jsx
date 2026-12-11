import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink } from 'lucide-react';
import { BRANDS } from '../data/cars';
import { getAllDealersInCity, getOpenState } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';

export default function DealersPage() {
  const { city, setCityModalOpen, openLead } = useApp();
  const [brandFilter, setBrandFilter] = useState('');

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const dealers = useMemo(() => getAllDealersInCity(city, brandFilter), [city, brandFilter]);
  const hrs = getOpenState();

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
            <Link to="/" className="hover:text-brand">Home</Link>
            <span>›</span>
            <b className="text-text">Dealers</b>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
            Authorised car dealers in <span className="text-brand">{city}</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            {dealers.length} verified showrooms for test drives, on-road quotes and servicing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface border border-line text-xs font-semibold text-text"
          >
            <option value="">All brands</option>
            {activeBrands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface text-xs font-semibold hover:bg-surface-2 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-brand" /> Change city
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {dealers.map((d) => (
          <article
            key={`${d.brand.slug}-${d.id}`}
            className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <BrandLogo brand={d.brand} size={40} />
                <div>
                  <h2 className="text-base font-bold text-text">
                    <Link to={d.url} className="hover:text-brand">
                      {d.name}
                    </Link>
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                    <CheckCircle2 className="w-3 h-3" /> Authorised {d.brand.name} {d.channel}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-muted">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{d.area}, {d.city}</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hrs.open ? 'text-accent' : 'text-muted'}`}>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{hrs.text}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {d.services.map((s) => (
                  <span key={s} className="px-2.5 py-0.5 rounded-full bg-surface-2 border border-line text-[11px] font-medium text-text">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => openLead(`${d.name} (${d.city})`)}
                className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition cursor-pointer"
              >
                Get best price
              </button>
              <Link
                to={d.url}
                className="px-3 py-2 rounded-xl border border-line hover:bg-surface-2 text-xs font-semibold text-text"
              >
                Storefront
              </Link>
              <a
                href={d.maps}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Maps directions"
                className="p-2 rounded-xl border border-line hover:bg-surface-2 text-muted hover:text-text"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
