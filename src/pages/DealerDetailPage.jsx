import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink, Car, Maximize2, Phone } from 'lucide-react';
import { findDealer, getDealerStock, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import SmoothImage from '../components/SmoothImage';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';

export default function DealerDetailPage() {
  const [searchParams] = useSearchParams();
  const { openImageViewer } = useApp();

  const dealer = useMemo(
    () =>
      findDealer({
        b: searchParams.get('b'),
        c: searchParams.get('c'),
        d: searchParams.get('d'),
        ch: searchParams.get('ch') || '',
      }),
    [searchParams]
  );

  const stock = useMemo(() => (dealer ? getDealerStock(dealer) : []), [dealer]);
  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(stock.length, {
    pageSize: 10,
    resetKey: dealer?.id || '',
    repeatWhenExhausted: true,
  });

  const shownStock = useMemo(() => repeatSlice(stock, visibleCount), [stock, visibleCount]);

  if (!dealer) {
    return (
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-text">Dealer not found</h1>
        <p className="text-sm text-muted mt-2">We couldn&apos;t find that showroom.</p>
        <Link to="/dealers" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          Browse all dealers
        </Link>
      </div>
    );
  }

  const hrs = getOpenState();
  const photos = getDealerPhotos(dealer);

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <nav className="text-xs text-muted mb-5 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <Link to="/dealers" className="hover:text-brand">Dealers</Link>
        <span>›</span>
        <b className="text-text">{dealer.name}</b>
      </nav>

      {/* Showroom Hero */}
      <div className="bg-surface border border-line rounded-3xl overflow-hidden">
        {photos.length > 0 && (
          <div
            className="h-60 sm:h-80 relative bg-surface-2 overflow-hidden cursor-pointer group"
            onClick={() =>
              openImageViewer(
                photos.map((p) => ({ src: p.src, part: `${dealer.name} — ${p.place}`, cat: 'Showroom', credit: `${p.artist} (${p.license})` })),
                0,
                dealer.name
              )
            }
          >
            <SmoothImage
              src={photos[0].src}
              alt={photos[0].place}
              priority
              wrapperClassName="w-full h-full"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand text-white text-xs font-bold">
              {dealer.distanceKm} km away
            </span>
            <span className="absolute top-4 right-4 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-md">
              <Maximize2 className="w-3.5 h-3.5" /> View full image
            </span>
            <span className="absolute bottom-3 left-4 text-xs text-white/90 font-medium">
              {photos[0].place}
            </span>
          </div>
        )}

        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <BrandLogo brand={dealer.brand} size={60} />
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Authorized {dealer.brand.name} {dealer.channel} Dealer
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text">{dealer.name}</h1>
              <p className="text-xs text-muted mt-1 max-w-xl">{dealer.description}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand" /> {dealer.area}, {dealer.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {dealer.phone}
                </span>
                <span className={`inline-flex items-center gap-1 ${hrs.open ? 'text-accent font-semibold' : ''}`}>
                  <Clock className="w-3.5 h-3.5" /> {hrs.text}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {dealer.services.map((s) => (
                  <span key={s} className="px-2.5 py-0.5 rounded-full bg-surface-2 border border-line text-[11px] font-semibold text-text">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href={dealer.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
            >
              Get directions <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Inventory in New Launches-style single-row cards */}
      <section className="mt-10">
        <div className="flex items-center gap-2 mb-5">
          <Car className="w-5 h-5 text-brand" />
          <h2 className="text-xl font-extrabold text-text">
            Cars available at {dealer.name} ({stock.length})
          </h2>
        </div>
        <div className="space-y-6">
          {shownStock.map((m, idx) => (
            <ShowcaseCarCard key={`${m.id}-${idx}`} model={m} />
          ))}
        </div>
        <InfiniteLoader
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          sentinelRef={sentinelRef}
          shownCount={shownStock.length}
          totalCount={totalItems}
        />
      </section>
    </div>
  );
}
