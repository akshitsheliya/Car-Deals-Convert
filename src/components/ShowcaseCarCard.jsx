import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Bookmark, Star, Maximize2 } from 'lucide-react';
import { BODY } from '../data/cars';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { priceRange, lakh, onRoadPrice } from '../utils/format';
import CarVisual from './CarVisual';

const PAINT = {
  be6: '#e0532c',
  'e-vitara': '#8c8f76',
  xuv3xo: '#8fa9c2',
  dzire: '#56657d',
  victoris: '#0f766e',
};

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
    <article className="group bg-surface border border-line hover:border-brand/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors">
      {/* Left: Car Image Stage (No hover scale) */}
      <div
        onClick={openFullImage}
        className="lg:col-span-5 relative h-60 lg:h-auto min-h-[240px] flex items-center justify-center p-6 overflow-hidden cursor-pointer"
        style={{
          background: `radial-gradient(circle at center, color-mix(in srgb, ${
            PAINT[model.id] || model.color
          } 12%, var(--surface-2)), var(--surface-2))`,
        }}
      >
        {badge && (
          <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-brand text-white text-[11px] font-bold">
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
          className={`absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            isFav
              ? 'bg-brand text-white border-brand'
              : 'bg-surface/90 text-muted border-line hover:text-brand hover:border-brand'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
        </button>

        <CarVisual
          model={model}
          useCutout
          imgClassName="max-h-52 w-auto object-contain"
        />

        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-surface/95 border border-line text-[11px] font-semibold text-text inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3 h-3" /> View gallery
        </span>
      </div>

      {/* Right: Details */}
      <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              {model.brandName} · {BODY[model.body]}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-text">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {model.rating} <span className="text-muted font-normal">({model.reviews})</span>
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
            <h3 className="text-2xl font-extrabold text-text">
              <Link to={`/model/${model.id}`} className="hover:text-brand transition-colors">
                {model.name}
              </Link>
            </h3>
            <div className="text-right">
              <div className="text-lg font-extrabold text-brand">
                {priceText || `₹ ${lakh(onRoadMin)} – ${lakh(onRoadMax)} Lakh`}
              </div>
              <div className="text-[11px] text-muted">
                Est. on-road in {city} · Ex-showroom {priceRange(model)}
              </div>
            </div>
          </div>

          {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-3 border-y border-line text-xs">
          <div>
            <span className="text-muted block">Fuel</span>
            <b className="text-text">{model.fuels.join(', ')}</b>
          </div>
          <div>
            <span className="text-muted block">Power</span>
            <b className="text-text">{model.powerText}</b>
          </div>
          <div>
            <span className="text-muted block">{model.isEV ? 'Range' : 'Mileage'}</span>
            <b className="text-text">{model.effText}</b>
          </div>
          <div>
            <span className="text-muted block">Gearbox</span>
            <b className="text-text">{model.transText}</b>
          </div>
          <div>
            <span className="text-muted block">Safety</span>
            <b className="text-text inline-flex items-center gap-1">
              {model.ncap ? (
                <>
                  <Shield className="w-3.5 h-3.5 text-accent" /> {model.ncap}★ NCAP
                </>
              ) : (
                'Not yet rated'
              )}
            </b>
          </div>
          <div>
            <span className="text-muted block">Variants</span>
            <b className="text-text">{model.variants.length} variants</b>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {model.colors.slice(0, 6).map(([cname, c1]) => (
                <span
                  key={cname}
                  title={cname}
                  className="w-4 h-4 rounded-full border border-line"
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

          <div className="flex items-center gap-2.5">
            <Link
              to={`/emi?m=${model.id}`}
              className="px-4 py-2 rounded-xl border border-line hover:border-brand text-xs font-semibold text-text transition-colors"
            >
              Calculate EMI
            </Link>
            <Link
              to={`/model/${model.id}`}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
            >
              Explore model →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
