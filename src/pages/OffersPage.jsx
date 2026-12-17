import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Gift, MapPin, Calendar, Maximize2 } from 'lucide-react';
import { OFFERS, OFFER_TYPES, getModel } from '../data/cars';
import { CAR_PHOTOS, BODY_FALLBACK_PHOTOS } from '../data/media';
import { useApp } from '../context/AppContext';
import { inr, priceRange } from '../utils/format';
import CarVisual from '../components/CarVisual';

export default function OffersPage() {
  const { city, openLead, openImageViewer } = useApp();
  const [typeFilter, setTypeFilter] = useState('all');

  const parsedOffers = useMemo(() => {
    return OFFERS.map(([modelId, dealer, area, validTill, items]) => {
      const model = getModel(modelId);
      const total = items.reduce((sum, [, , amt]) => sum + amt, 0);
      return { modelId, model, dealer, area, validTill, items, total };
    })
      .filter((o) => o.model)
      .filter((o) => typeFilter === 'all' || o.items.some(([t]) => t === typeFilter))
      .sort((a, b) => b.total - a.total);
  }, [typeFilter]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent mb-1">
          <Tag className="w-3.5 h-3.5" /> Verified deals
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
          New car dealer offers in <span className="text-brand">{city}</span>
        </h1>
        <p className="text-sm text-muted mt-1">
          Cash discounts, exchange bonuses, corporate benefits and EV charging perks from authorised dealerships.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-6">
        <button
          type="button"
          onClick={() => setTypeFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            typeFilter === 'all' ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
          }`}
        >
          All offers
        </button>
        {Object.entries(OFFER_TYPES).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTypeFilter(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              typeFilter === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Single-column list: one offer per row */}
      <div className="space-y-4">
        {parsedOffers.map((o) => {
          const photo = CAR_PHOTOS[o.model.id] || BODY_FALLBACK_PHOTOS[o.model.body] || BODY_FALLBACK_PHOTOS.suv;
          return (
            <article
              key={`${o.modelId}-${o.dealer}`}
              className="group bg-surface border border-line hover:border-white/20 rounded-2xl overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
            >
              {/* Car Image */}
              <div
                className="relative md:w-72 h-48 md:h-auto shrink-0 bg-surface-2 overflow-hidden cursor-pointer"
                onClick={() =>
                  openImageViewer(
                    [{ src: photo.src, part: `${o.model.full} — Offer at ${o.dealer}`, cat: 'Offers' }],
                    0,
                    o.model.full
                  )
                }
              >
                <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-white text-xs font-bold shadow-sm">
                  <Gift className="w-3.5 h-3.5" /> Save up to {inr(o.total)}
                </span>
                <CarVisual
                  model={o.model}
                  imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/65 border border-white/15 text-white text-[10px] font-semibold inline-flex items-center gap-1 backdrop-blur-md opacity-85 group-hover:opacity-100">
                  <Maximize2 className="w-3 h-3" /> View
                </span>
              </div>

              {/* Offer Details */}
              <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold text-muted uppercase tracking-widest">{o.model.brandName}</div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mt-0.5">
                    <h2 className="text-lg font-extrabold text-text">
                      <Link to={`/model/${o.model.id}`} className="hover:text-brand transition-colors">
                        {o.model.name}
                      </Link>
                    </h2>
                    <span className="text-xs font-semibold text-muted">Ex-showroom {priceRange(o.model)}</span>
                  </div>

                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-line">
                    {o.items.map(([type, label, amt]) => (
                      <li
                        key={`${type}-${label}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-2/60 border border-line text-xs"
                      >
                        <span className="text-muted">{label}</span>
                        <b className="text-accent shrink-0">{inr(amt)}</b>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand" /> {o.dealer}, {o.area}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Valid till{' '}
                    {new Date(o.validTill + 'T00:00:00').toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              </div>

              {/* Action Column */}
              <div className="md:w-56 p-5 border-t md:border-t-0 md:border-l border-line bg-surface-2/40 flex flex-col justify-center gap-3 shrink-0">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-muted block">Total benefits</span>
                  <b className="text-xl font-extrabold text-accent">{inr(o.total)}</b>
                </div>
                <button
                  type="button"
                  onClick={() => openLead(`${o.model.full} offer (${o.dealer})`)}
                  className="w-full py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition cursor-pointer"
                >
                  Claim this offer
                </button>
                <Link
                  to={`/model/${o.model.id}`}
                  className="text-center text-xs font-semibold text-muted hover:text-text"
                >
                  View model details →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
