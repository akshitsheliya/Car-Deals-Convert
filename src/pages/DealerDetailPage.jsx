import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink, Car, Maximize2 } from 'lucide-react';
import { findDealer, getDealerStock, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import SmoothImage from '../components/SmoothImage';
import { ModelCard } from '../components/ModelCard';

export default function DealerDetailPage() {
  const [searchParams] = useSearchParams();
  const { openLead, openImageViewer } = useApp();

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

  if (!dealer) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-text">Dealer not found</h1>
        <p className="text-sm text-muted mt-2">We couldn&apos;t find that showroom.</p>
        <Link to="/dealers" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          Browse all dealers
        </Link>
      </div>
    );
  }

  const stock = getDealerStock(dealer);
  const hrs = getOpenState();
  const photos = getDealerPhotos(dealer);

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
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
            className="h-56 sm:h-72 relative bg-surface-2 overflow-hidden cursor-pointer group"
            onClick={() =>
              openImageViewer(
                photos.map((p) => ({ src: p.src, part: p.place, cat: 'Showroom', credit: `${p.artist} (${p.license})` })),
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
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
            <span className="absolute top-3 right-4 px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-md">
              <Maximize2 className="w-3.5 h-3.5" /> View full image
            </span>
            <span className="absolute bottom-3 right-4 text-[11px] text-white/80">
              Representative showroom · {photos[0].artist} ({photos[0].license})
            </span>
          </div>
        )}

        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <BrandLogo brand={dealer.brand} size={56} />
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Authorised {dealer.brand.name} {dealer.channel} Dealer
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text">{dealer.name}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand" /> {dealer.area}, {dealer.city}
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
            <button
              type="button"
              onClick={() => openLead(`${dealer.name} (${dealer.city})`)}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-bold cursor-pointer"
            >
              Book test drive / quote
            </button>
            <a
              href={dealer.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-line hover:bg-surface-2 text-sm font-semibold text-text"
            >
              Directions <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Inventory */}
      <section className="mt-10">
        <div className="flex items-center gap-2 mb-5">
          <Car className="w-5 h-5 text-brand" />
          <h2 className="text-xl font-extrabold text-text">
            Cars available at {dealer.name} ({stock.length})
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stock.map((m) => (
            <ModelCard key={m.id} model={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
