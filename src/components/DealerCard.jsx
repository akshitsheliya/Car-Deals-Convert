import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ExternalLink, Maximize2, Phone } from 'lucide-react';
import { getDealerPhotos, getDealerStock } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from './BrandLogo';
import SmoothImage from './SmoothImage';
import { TYPO } from '../styles/typography';

export default function DealerCard({ dealer, hrs }) {
  const { openImageViewer } = useApp();
  const photos = getDealerPhotos(dealer);
  const primaryPhoto = photos[0];
  const stockCount = getDealerStock(dealer).length;

  return (
    <article className="group bg-surface border border-line hover:border-brand/55 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:items-center transition-colors">
      {/* Left: Full Showroom Photo */}
      {primaryPhoto && (
        <div
          className="lg:col-span-5 relative h-52 lg:h-full min-h-[210px] bg-white lg:border-r border-line/70 overflow-hidden cursor-pointer"
          onClick={() =>
            openImageViewer(
              photos.map((p) => ({
                src: p.src,
                part: `${dealer.name} — ${p.place}`,
                cat: 'Showroom',
                credit: `${p.artist} (${p.license})`,
              })),
              0,
              dealer.name
            )
          }
        >
          <span className="absolute top-3.5 left-3.5 z-10 px-2.5 py-0.5 rounded-full bg-brand text-white text-[11px] font-semibold">
            {dealer.distanceKm} km away
          </span>
          <SmoothImage
            src={primaryPhoto.src}
            alt={`${dealer.name} showroom`}
            wrapperClassName="w-full h-full"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 border border-line text-[11px] font-medium text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-3 h-3" /> View showroom
          </span>
        </div>
      )}

      {/* Right: Spacious Dealer Details */}
      <div className="lg:col-span-7 p-5 sm:px-6 sm:py-5 flex flex-col justify-center gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <BrandLogo brand={dealer.brand} size={38} />
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                {dealer.brand.name} {dealer.channel}
              </div>
              <h3 className={TYPO.cardTitle}>
                <Link to={dealer.url} className="hover:text-brand transition-colors">
                  {dealer.name}
                </Link>
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                <CheckCircle2 className="w-3.5 h-3.5" /> Authorized {dealer.brand.name} {dealer.channel} Dealer
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-muted mt-1.5 leading-relaxed">{dealer.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-2.5 my-2.5 border-y border-line/80 text-xs">
            <div>
              <span className="text-[11px] text-muted block">Location</span>
              <b className="text-text font-medium inline-flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                {dealer.area}, {dealer.city}
              </b>
            </div>
            <div>
              <span className="text-[11px] text-muted block">Contact</span>
              <b className="text-text font-medium inline-flex items-center gap-1 mt-0.5">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                {dealer.phone}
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
            {dealer.services.map((s) => (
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
              href={dealer.maps}
              target="_blank"
              rel="noopener noreferrer"
              className={TYPO.btnOutline}
            >
              Directions <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link to={dealer.url} className={TYPO.btnPrimary}>
              View storefront →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
