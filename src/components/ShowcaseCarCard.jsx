import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Bookmark, Star, Maximize2 } from 'lucide-react';
import { BODY } from '../data/cars';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { priceRange, lakh, onRoadPrice } from '../utils/format';
import CarVisual from './CarVisual';
import EmiOfferBox from './EmiOfferBox';
import { TYPO } from '../styles/typography';

export default function ShowcaseCarCard({
  model,
  badgeText,
  priceText,
  subtitle,
}) {
  const { city, favs, toggleFav, compare, toggleCompare, openImageViewer } = useApp();
  const base = model.variants[0];
  const isFav = favs.has(model.id);
  const isCmp = compare.includes(base.id);

  const onRoadMin = onRoadPrice(model.min, model.isEV);
  const onRoadMax = onRoadPrice(model.max, model.isEV);

  const openFullImage = () => {
    const items = getModelGallery(model);
    openImageViewer(items, 0, model.full, model);
  };

  const badge = badgeText || model.tag || (model.isEV ? 'Electric' : model.sponsored ? 'Sponsored' : '');

  return (
    <article className="group bg-surface border border-line hover:border-brand/55 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:items-center transition-colors">
      {/* Left: Pure White Studio Image Stage */}
      <div
        onClick={openFullImage}
        className="lg:col-span-5 relative h-56 lg:h-full min-h-[220px] flex items-center justify-center p-5 overflow-hidden cursor-pointer bg-white lg:border-r border-line/70"
      >
        {badge && (
          <span className="absolute top-3.5 left-3.5 z-10 px-2.5 py-0.5 rounded-full bg-brand text-white text-[11px] font-semibold">
            {badge}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFav(model.id, model.name);
          }}
          aria-label={`Save ${model.name}`}
          className={`absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            isFav
              ? 'bg-brand text-white border-brand'
              : 'bg-white text-muted border-line hover:text-brand hover:border-brand'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
        </button>

        <CarVisual
          model={model}
          useCutout
          imgClassName="max-h-48 w-auto object-contain"
        />

        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 border border-line text-[11px] font-medium text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3 h-3" /> View gallery
        </span>
      </div>

      {/* Right: Compact Senior UI Details */}
      <div className="lg:col-span-7 p-5 sm:px-6 sm:py-5 flex flex-col justify-center gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-muted">
            <span>
              {model.brandName} · {BODY[model.body]}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-text normal-case tracking-normal">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {model.rating} <span className="text-muted font-normal">({model.reviews})</span>
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
            <h3 className={TYPO.cardTitle}>
              <Link to={`/model/${model.id}`} className="hover:text-brand transition-colors">
                {model.name}
              </Link>
            </h3>
            <div className="text-right">
              <div className="text-base sm:text-lg font-bold text-text">
                {priceText || `₹ ${lakh(onRoadMin)} – ${lakh(onRoadMax)} Lakh`}
              </div>
              <div className="text-[11px] text-muted">
                On-road in {city} · Ex-showroom {priceRange(model)}
              </div>
            </div>
          </div>

          {subtitle && <p className="text-xs sm:text-sm text-muted mt-1">{subtitle}</p>}
        </div>

        {/* Full-content 3-column spec grid (no ellipsis truncation) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 py-2.5 border-y border-line/80 text-xs">
          <div>
            <span className="text-[11px] text-muted block">Fuel</span>
            <b className="text-text font-medium block">{model.fuels.join(', ')}</b>
          </div>
          <div>
            <span className="text-[11px] text-muted block">Power</span>
            <b className="text-text font-medium block">{model.powerText}</b>
          </div>
          <div>
            <span className="text-[11px] text-muted block">{model.isEV ? 'Range' : 'Mileage'}</span>
            <b className="text-text font-medium block">{model.effText}</b>
          </div>
          <div>
            <span className="text-[11px] text-muted block">Gearbox</span>
            <b className="text-text font-medium block">{model.transText}</b>
          </div>
          <div>
            <span className="text-[11px] text-muted block">Safety</span>
            <b className="text-text font-medium inline-flex items-center gap-1">
              {model.ncap ? (
                <>
                  <Shield className="w-3 h-3 text-accent shrink-0" /> {model.ncap}★ NCAP
                </>
              ) : (
                'Not tested'
              )}
            </b>
          </div>
          <div>
            <span className="text-[11px] text-muted block">Variants</span>
            <b className="text-text font-medium block">{model.variants.length} trims</b>
          </div>
        </div>

        <EmiOfferBox model={model} onRoadLakhs={onRoadMin} compact />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {model.colors.slice(0, 6).map(([cname, c1]) => (
                <span
                  key={cname}
                  title={cname}
                  className="w-3.5 h-3.5 rounded-full border border-line"
                  style={{ backgroundColor: c1 }}
                />
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-text cursor-pointer select-none ml-2">
              <input
                type="checkbox"
                checked={isCmp}
                onChange={() => toggleCompare(base.id, `${model.name} ${base.name}`)}
                className="rounded accent-brand w-3.5 h-3.5 cursor-pointer"
              />
              Compare
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/emi?m=${model.id}`} className={TYPO.btnOutline}>
              Calculate EMI
            </Link>
            <Link to={`/model/${model.id}`} className={TYPO.btnPrimary}>
              Explore model →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
