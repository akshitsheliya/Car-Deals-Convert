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
import { TYPO } from '../styles/typography';
import { PageHeader } from '../components/SectionHeader';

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
      <PageHeader
        title={
          <>
            Authorized car dealers in <span className="text-brand">{city}</span>
          </>
        }
        description={`${dealers.length} verified showrooms with distance, hours, models in stock & directions.`}
        right={
          <CustomSelect
            value={brandFilter}
            onChange={setBrandFilter}
            searchable
            ariaLabel="Filter dealers by brand"
            className="w-52"
            buttonClassName="py-2 bg-surface text-xs font-medium"
            options={[
              { value: '', label: 'All brands', icon: <Layers className="w-4 h-4 text-muted" /> },
              ...activeBrands.map((b) => ({
                value: b.slug,
                label: b.name,
                icon: <BrandLogo brand={b} size={20} />,
              })),
            ]}
          />
        }
      />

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
                  className="group bg-surface border border-line hover:border-brand/55 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:items-center transition-colors"
                >
                  {/* Showroom image before dealer name */}
                  {primaryPhoto && (
                    <div
                      className="lg:col-span-5 relative h-56 lg:h-full min-h-[210px] bg-white lg:border-r border-line/70 overflow-hidden cursor-pointer"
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
                      <span className="absolute top-3.5 left-3.5 z-10 px-2.5 py-0.5 rounded-full bg-brand text-white text-[11px] font-semibold">
                        {d.distanceKm} km away
                      </span>
                      <SmoothImage
                        src={primaryPhoto.src}
                        alt={`${d.name} showroom`}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 border border-line text-[11px] font-medium text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3 h-3" /> View showroom
                      </span>
                    </div>
                  )}

                  {/* Dealer Details */}
                  <div className="lg:col-span-7 p-5 sm:px-6 sm:py-5 flex flex-col justify-center gap-3">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <BrandLogo brand={d.brand} size={38} />
                        <div>
                          <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                            {d.brand.name} {d.channel}
                          </div>
                          <h2 className={TYPO.cardTitle}>
                            <Link to={d.url} className="hover:text-brand transition-colors">
                              {d.name}
                            </Link>
                          </h2>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Authorized {d.brand.name} {d.channel} Dealer
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-muted mt-1.5 leading-relaxed">{d.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-2.5 my-2.5 border-y border-line/80 text-xs">
                        <div>
                          <span className="text-[11px] text-muted block">Location</span>
                          <b className="text-text font-medium inline-flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                            {d.area}, {d.city}
                          </b>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted block">Contact</span>
                          <b className="text-text font-medium inline-flex items-center gap-1 mt-0.5">
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            {d.phone}
                          </b>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted block">Hours</span>
                          <b className={`font-medium inline-flex items-center gap-1 mt-0.5 ${hrs.open ? 'text-accent' : 'text-text'}`}>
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
                            className="px-2.5 py-1 rounded-full bg-surface-2 border border-line/80 text-[11px] font-medium text-text"
                          >
                            {s}
                          </span>
                        ))}
                        {stockCount > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-semibold">
                            {stockCount} models
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={d.maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={TYPO.btnOutline}
                        >
                          Directions <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <Link to={d.url} className={TYPO.btnPrimary}>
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
