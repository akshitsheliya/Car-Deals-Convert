import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink, Maximize2 } from 'lucide-react';
import { BRANDS } from '../data/cars';
import { getAllDealersInCity, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import SmoothImage from '../components/SmoothImage';

export default function DealersPage() {
  const { city, setCityModalOpen, openLead, openImageViewer } = useApp();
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

      {/* Single-column list: one dealer per row with showroom image before dealer name */}
      <div className="space-y-4">
        {dealers.map((d) => {
          const photos = getDealerPhotos(d);
          const primaryPhoto = photos[0];
          return (
            <article
              key={`${d.brand.slug}-${d.id}`}
              className="group bg-surface border border-line hover:border-white/20 rounded-2xl overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
            >
              {/* Showroom image BEFORE dealer name */}
              {primaryPhoto && (
                <div
                  className="relative md:w-72 h-48 md:h-auto shrink-0 bg-surface-2 overflow-hidden cursor-pointer"
                  onClick={() =>
                    openImageViewer(
                      photos.map((p) => ({
                        src: p.src,
                        part: `${d.name} — ${p.place}`,
                        cat: 'Showroom',
                        credit: `${p.artist} (${p.license})`,
                      })),
                      0,
                      d.name
                    )
                  }
                >
                  <SmoothImage
                    src={primaryPhoto.src}
                    alt={`${d.name} showroom`}
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/65 border border-white/15 text-white text-[10px] font-semibold inline-flex items-center gap-1 backdrop-blur-md opacity-85 group-hover:opacity-100">
                    <Maximize2 className="w-3 h-3" /> View
                  </span>
                </div>
              )}

              {/* Dealer Details */}
              <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <BrandLogo brand={d.brand} size={42} />
                    <div>
                      <h2 className="text-lg font-extrabold text-text">
                        <Link to={d.url} className="hover:text-brand transition-colors">
                          {d.name}
                        </Link>
                      </h2>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Authorised {d.brand.name} {d.channel} Dealer
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                      <span>
                        {d.area}, {d.city}
                      </span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${hrs.open ? 'text-accent font-medium' : 'text-muted'}`}>
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{hrs.text}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {d.services.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full bg-surface-2 border border-line text-[11px] font-semibold text-text"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="md:w-56 p-5 border-t md:border-t-0 md:border-l border-line bg-surface-2/40 flex flex-row md:flex-col justify-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openLead(`${d.name} (${d.city})`)}
                  className="flex-1 md:flex-none py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition cursor-pointer"
                >
                  Get best price
                </button>
                <div className="flex gap-2">
                  <Link
                    to={d.url}
                    className="flex-1 py-2 px-3 rounded-xl border border-line hover:bg-surface text-center text-xs font-semibold text-text transition"
                  >
                    Storefront
                  </Link>
                  <a
                    href={d.maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Google Maps directions"
                    className="p-2 rounded-xl border border-line hover:bg-surface text-muted hover:text-text inline-flex items-center justify-center transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
