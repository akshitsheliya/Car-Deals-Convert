import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink, Maximize2, Phone, Layers } from 'lucide-react';
import CarLoader from '../components/CarLoader';
import { BRANDS } from '../data/cars';
import { getAllDealersInCity, getOpenState, getDealerPhotos, getDealerStock } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import SmoothImage from '../components/SmoothImage';
import CustomSelect from '../components/CustomSelect';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';

export default function DealersPage() {
  const { city, openImageViewer } = useApp();
  const [brandFilter, setBrandFilter] = useState('');

  const isFiltering = useFilterLoading(`${city}-${brandFilter}`, 300);

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const dealers = useMemo(() => getAllDealersInCity(city, brandFilter), [city, brandFilter]);
  const hrs = getOpenState();

  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(dealers.length, {
    pageSize: 10,
    resetKey: `${city}-${brandFilter}`,
    repeatWhenExhausted: true,
  });

  const shownDealers = useMemo(() => repeatSlice(dealers, visibleCount), [dealers, visibleCount]);

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
            <Link to="/" className="hover:text-brand">Home</Link>
            <span>›</span>
            <b className="text-text">Dealers</b>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
            Authorized car dealers in <span className="text-brand">{city}</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            {dealers.length} verified showrooms with distance, hours, models in stock &amp; directions.
          </p>
        </div>

        <CustomSelect
          value={brandFilter}
          onChange={setBrandFilter}
          searchable
          ariaLabel="Filter dealers by brand"
          className="w-52"
          buttonClassName="py-2 bg-surface text-xs font-semibold"
          options={[
            { value: '', label: 'All brands', icon: <Layers className="w-4 h-4 text-muted" /> },
            ...activeBrands.map((b) => ({
              value: b.slug,
              label: b.name,
              icon: <BrandLogo brand={b} size={20} />,
            })),
          ]}
        />
      </div>

      {isFiltering ? (
        <div className="bg-surface border border-line rounded-3xl p-12 flex items-center justify-center">
          <CarLoader size="lg" label="Loading dealers..." />
        </div>
      ) : (
        <>
          {/* New Launches-style 12-col single-row dealer cards */}
          <div className="space-y-6">
            {shownDealers.map((d, idx) => {
              const photos = getDealerPhotos(d);
              const primaryPhoto = photos[0];
              const stockCount = getDealerStock(d).length;
              return (
                <article
                  key={`${d.brand.slug}-${d.id}-${idx}`}
                  className="group bg-surface border border-line hover:border-brand/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors"
                >
                  {/* Showroom image before dealer name */}
                  {primaryPhoto && (
                    <div
                      className="lg:col-span-5 relative h-60 lg:h-auto min-h-[220px] bg-surface-2 overflow-hidden cursor-pointer"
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
                      <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-brand text-white text-[11px] font-bold">
                        {d.distanceKm} km away
                      </span>
                      <SmoothImage
                        src={primaryPhoto.src}
                        alt={`${d.name} showroom`}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-surface/95 border border-line text-[11px] font-semibold text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3 h-3" /> View showroom
                      </span>
                    </div>
                  )}

                  {/* Dealer Details */}
                  <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <BrandLogo brand={d.brand} size={42} />
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-muted">
                            {d.brand.name} {d.channel}
                          </div>
                          <h2 className="text-xl font-extrabold text-text">
                            <Link to={d.url} className="hover:text-brand transition-colors">
                              {d.name}
                            </Link>
                          </h2>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Authorized {d.brand.name} {d.channel} Dealer
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-muted mt-2 leading-relaxed">{d.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 my-3 border-y border-line text-xs">
                        <div>
                          <span className="text-muted block">Location</span>
                          <b className="text-text inline-flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                            {d.area}, {d.city}
                          </b>
                        </div>
                        <div>
                          <span className="text-muted block">Contact</span>
                          <b className="text-text inline-flex items-center gap-1 mt-0.5">
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            {d.phone}
                          </b>
                        </div>
                        <div>
                          <span className="text-muted block">Hours</span>
                          <b className={`inline-flex items-center gap-1 mt-0.5 ${hrs.open ? 'text-accent' : 'text-text'}`}>
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            {hrs.text}
                          </b>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {d.services.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-full bg-surface-2 border border-line text-[11px] font-semibold text-text"
                          >
                            {s}
                          </span>
                        ))}
                        {stockCount > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-bold">
                            {stockCount} models
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={d.maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line hover:border-brand text-xs font-semibold text-text transition-colors"
                        >
                          Directions <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <Link
                          to={d.url}
                          className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
                        >
                          View storefront →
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
            shownCount={shownDealers.length}
            totalCount={totalItems}
          />
        </>
      )}
    </div>
  );
}
