import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, Phone, ExternalLink } from 'lucide-react';
import { getBrand, MODELS } from '../data/cars';
import { getRoster, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';

export default function BrandDetailPage() {
  const { slug } = useParams();
  const brand = getBrand(slug);
  const { city } = useApp();

  const models = useMemo(() => MODELS.filter((m) => m.brand === slug), [slug]);
  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(models.length, {
    pageSize: 10,
    resetKey: slug,
    repeatWhenExhausted: true,
  });
  const shownModels = useMemo(() => repeatSlice(models, visibleCount), [models, visibleCount]);
  const dealers = useMemo(() => {
    if (!brand) return [];
    const chans = brand.slug === 'maruti-suzuki' ? ['Arena', 'NEXA'] : [''];
    return chans.flatMap((ch) => getRoster(brand.slug, ch, city));
  }, [brand, city]);
  const hrs = getOpenState();

  if (!brand) {
    return (
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-text">Brand not found</h1>
        <Link to="/brands" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          All brands
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <nav className="text-xs text-muted mb-5 flex items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <Link to="/brands" className="hover:text-brand">Brands</Link>
        <span>›</span>
        <b className="text-text">{brand.name}</b>
      </nav>

      <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 mb-8">
        <BrandLogo brand={brand} size={72} />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">{brand.name} Cars</h1>
          <p className="text-sm text-muted mt-1 max-w-2xl">{brand.about}</p>
        </div>
      </div>

      {models.length > 0 ? (
        <section className="space-y-6 mb-12">
          <h2 className="text-xl font-extrabold text-text">{brand.name} models ({models.length})</h2>
          {shownModels.map((m, idx) => (
            <ShowcaseCarCard key={`${m.id}-${idx}`} model={m} />
          ))}
          <InfiniteLoader
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            sentinelRef={sentinelRef}
            shownCount={shownModels.length}
            totalCount={totalItems}
          />
        </section>
      ) : (
        <div className="bg-surface border border-line rounded-2xl p-8 text-center mb-12">
          <p className="text-sm text-muted">
            Models for {brand.name} are coming soon to the CarOne catalogue.
          </p>
        </div>
      )}

      {dealers.length > 0 && (
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-text">
              {brand.name} dealers in <span className="text-brand">{city}</span>
            </h2>
            <p className="text-xs text-muted mt-0.5">{dealers.length} authorized showrooms</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dealers.map((d) => {
              const photo = getDealerPhotos(d)[0];
              return (
                <article
                  key={d.id}
                  className="bg-surface border border-line hover:border-brand/60 rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-colors"
                >
                  {photo && (
                    <div className="sm:w-40 h-40 sm:h-auto shrink-0 bg-surface-2 overflow-hidden relative">
                      <img src={photo.src} alt={d.name} className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                        {d.distanceKm} km away
                      </span>
                    </div>
                  )}
                  <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <BrandLogo brand={d.brand} size={32} />
                        <div>
                          <Link to={d.url} className="text-sm font-bold text-text hover:text-brand block">
                            {d.name}
                          </Link>
                          <span className="inline-flex items-center gap-1 text-[11px] text-accent font-medium">
                            <CheckCircle2 className="w-3 h-3" /> Authorized {d.brand.name} {d.channel}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-muted space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-brand" /> {d.area}, {d.city}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" /> {d.phone}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" /> {hrs.text}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={d.url}
                        className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-center text-xs font-semibold transition-colors"
                      >
                        Storefront →
                      </Link>
                      <a
                        href={d.maps}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl border border-line hover:border-brand text-xs font-semibold inline-flex items-center gap-1"
                      >
                        Map <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
