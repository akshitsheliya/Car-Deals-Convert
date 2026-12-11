import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Gift, MapPin, Calendar } from 'lucide-react';
import { OFFERS, OFFER_TYPES, getModel } from '../data/cars';
import { useApp } from '../context/AppContext';
import { inr, priceRange } from '../utils/format';
import CarVisual from '../components/CarVisual';

export default function OffersPage() {
  const { city, openLead } = useApp();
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {parsedOffers.map((o) => (
          <article
            key={`${o.modelId}-${o.dealer}`}
            className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition"
          >
            <Link
              to={`/model/${o.model.id}`}
              className="h-44 bg-surface-2 relative flex items-center justify-center overflow-hidden"
            >
              <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-white text-xs font-bold">
                <Gift className="w-3.5 h-3.5" /> Save up to {inr(o.total)}
              </span>
              <CarVisual model={o.model} imgClassName="w-full h-full object-cover" />
            </Link>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-muted uppercase">{o.model.brandName}</div>
                <h2 className="text-lg font-extrabold text-text">
                  <Link to={`/model/${o.model.id}`} className="hover:text-brand">
                    {o.model.name}
                  </Link>
                </h2>
                <div className="text-xs text-muted mt-0.5">{priceRange(o.model)} ex-showroom</div>

                <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                  {o.items.map(([type, label, amt]) => (
                    <li key={`${type}-${label}`} className="flex items-center justify-between text-xs">
                      <span className="text-muted">{label}</span>
                      <b className="text-accent">{inr(amt)}</b>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-2 border-t border-line">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {o.dealer}, {o.area}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Till {new Date(o.validTill + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openLead(`${o.model.full} offer (${o.dealer})`)}
                  className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition cursor-pointer"
                >
                  Claim this offer
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
