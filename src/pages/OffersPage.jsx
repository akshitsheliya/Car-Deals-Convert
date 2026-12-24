import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Gift, MapPin, Calendar, Maximize2, Shield } from 'lucide-react';
import CarLoader from '../components/CarLoader';
import { OFFERS, OFFER_TYPES, BODY, getModel } from '../data/cars';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { inr, priceRange, lakh, onRoadPrice } from '../utils/format';
import CarVisual from '../components/CarVisual';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import { TYPO } from '../styles/typography';
import { PageHeader } from '../components/SectionHeader';

export default function OffersPage() {
  const { city, openImageViewer } = useApp();
  const [typeFilter, setTypeFilter] = useState('all');

  const isFiltering = useFilterLoading(typeFilter, 300);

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

  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(parsedOffers.length, {
    pageSize: 10,
    resetKey: typeFilter,
    repeatWhenExhausted: true,
  });

  const shownOffers = useMemo(() => repeatSlice(parsedOffers, visibleCount), [parsedOffers, visibleCount]);

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-accent">
            <Tag className="w-3.5 h-3.5" /> Verified deals
          </span>
        }
        title={
          <>
            New car dealer offers in <span className="text-brand">{city}</span>
          </>
        }
        description="Cash discounts, exchange bonuses, corporate benefits and EV charging perks from authorized dealerships."
      />

      <div className="flex flex-wrap gap-1.5 mb-6">
        <button
          type="button"
          onClick={() => setTypeFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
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
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              typeFilter === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isFiltering ? (
        <div className="bg-surface border border-line rounded-3xl p-12 flex items-center justify-center">
          <CarLoader size="lg" label="Loading offers..." />
        </div>
      ) : (
        <>
          {/* New Launches-style 12-col single-row offer cards */}
          <div className="space-y-6">
            {shownOffers.map((o, idx) => {
              const onRoadMin = onRoadPrice(o.model.min, o.model.isEV);
              const onRoadMax = onRoadPrice(o.model.max, o.model.isEV);
              return (
                <article
                  key={`${o.modelId}-${o.dealer}-${idx}`}
                  className="group bg-surface border border-line hover:border-brand/55 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:items-center transition-colors"
                >
                  <div
                    onClick={() => openImageViewer(getModelGallery(o.model), 0, o.model.full, o.model)}
                    className="lg:col-span-5 relative h-56 lg:h-full min-h-[220px] flex items-center justify-center p-5 overflow-hidden cursor-pointer bg-white lg:border-r border-line/70"
                  >
                    <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent text-white text-[11px] font-semibold">
                      <Gift className="w-3 h-3" /> Save up to {inr(o.total)}
                    </span>
                    <CarVisual model={o.model} useCutout imgClassName="max-h-48 w-auto object-contain" />
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 border border-line text-[11px] font-medium text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3 h-3" /> View gallery
                    </span>
                  </div>

                  <div className="lg:col-span-7 p-5 sm:px-6 sm:py-5 flex flex-col justify-center gap-3">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        {o.model.brandName} · {BODY[o.model.body]}
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
                        <h2 className={TYPO.cardTitle}>
                          <Link to={`/model/${o.model.id}`} className="hover:text-brand transition-colors">
                            {o.model.name}
                          </Link>
                        </h2>
                        <div className="text-right">
                          <div className="text-base sm:text-lg font-bold text-text">
                            ₹ {lakh(onRoadMin)} – {lakh(onRoadMax)} Lakh
                          </div>
                          <div className="text-[11px] text-muted">
                            On-road in {city} · Ex-showroom {priceRange(o.model)}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 py-2.5 my-2.5 border-y border-line/80 text-xs">
                        <div>
                          <span className="text-[11px] text-muted block">Fuel</span>
                          <b className="text-text font-medium">{o.model.fuels.join(', ')}</b>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted block">{o.model.isEV ? 'Range' : 'Mileage'}</span>
                          <b className="text-text font-medium">{o.model.effText}</b>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted block">Safety</span>
                          <b className="text-text font-medium inline-flex items-center gap-1">
                            {o.model.ncap ? (
                              <>
                                <Shield className="w-3 h-3 text-accent" /> {o.model.ncap}★ NCAP
                              </>
                            ) : (
                              'Not rated'
                            )}
                          </b>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 py-1">
                        {o.items.map(([type, label, amt]) => (
                          <div
                            key={`${type}-${label}`}
                            className="flex items-center justify-between gap-2 py-0.5 text-xs"
                          >
                            <span className="text-muted">{label}</span>
                            <b className="text-accent font-semibold shrink-0">{inr(amt)}</b>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line/80">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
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

                      <div className="flex items-center gap-2">
                        <Link to={`/emi?m=${o.model.id}`} className={TYPO.btnOutline}>
                          Calculate EMI
                        </Link>
                        <Link to={`/model/${o.model.id}`} className={TYPO.btnPrimary}>
                          Explore model →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <InfiniteLoader
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            sentinelRef={sentinelRef}
            shownCount={shownOffers.length}
            totalCount={totalItems}
          />
        </>
      )}
    </div>
  );
}
