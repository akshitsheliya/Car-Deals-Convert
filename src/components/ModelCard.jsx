import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Star, Shield, Fuel, Zap, Gauge, Droplets, MapPin, Cog, Armchair, Maximize2 } from 'lucide-react';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { price, priceRange, lakh, onRoadPrice } from '../utils/format';
import CarVisual from './CarVisual';

export function ModelCard({ model }) {
  const { city, favs, toggleFav, compare, toggleCompare, openImageViewer } = useApp();
  const base = model.variants[0];
  const isFav = favs.has(model.id);
  const isCmp = compare.includes(base.id);
  const url = `/model/${model.id}`;

  const onRoadMin = onRoadPrice(model.min, model.isEV);
  const onRoadMax = onRoadPrice(model.max, model.isEV);

  return (
    <article
      className={`group relative flex flex-col bg-surface border rounded-2xl overflow-hidden transition-colors ${
        model.sponsored ? 'border-ad/50' : 'border-line hover:border-brand/60'
      }`}
    >
      <Link to={url} className="relative h-44 flex items-center justify-center overflow-hidden bg-surface-2" aria-label={model.full}>
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          {model.sponsored && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-ad-soft text-ad border border-ad/30">
              Sponsored
            </span>
          )}
          {model.tag && (
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-brand text-white">
              {model.tag}
            </span>
          )}
          {model.isEV && (
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-accent text-white">
              EV
            </span>
          )}
          {model.ncap > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-surface/95 text-text border border-line">
              <Shield className="w-3 h-3 text-accent" />
              {model.ncap}★
            </span>
          )}
        </div>
        <CarVisual model={model} imgClassName="w-full h-full object-cover" />
      </Link>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          openImageViewer(getModelGallery(model), 0, model.full);
        }}
        aria-label={`View full image of ${model.name}`}
        className="absolute bottom-[calc(100%-10.25rem)] right-3 z-10 w-7 h-7 rounded-lg flex items-center justify-center bg-surface/90 text-text border border-line hover:border-brand opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <Maximize2 className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => toggleFav(model.id, model.name)}
        aria-label={`Save ${model.name}`}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
          isFav
            ? 'bg-brand text-white border-brand'
            : 'bg-surface/90 text-muted border-line hover:text-brand hover:border-brand'
        }`}
      >
        <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
      </button>

      <div className="p-4 flex flex-col flex-1 gap-3">
        <div>
          <div className="text-[11px] font-bold text-muted uppercase tracking-widest">{model.brandName}</div>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <h3 className="text-base font-bold text-text leading-snug">
              <Link to={url} className="hover:text-brand transition-colors">
                {model.name}
              </Link>
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-text shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {model.rating}
              <span className="text-muted font-normal">({model.reviews})</span>
            </span>
          </div>
        </div>

        <div>
          <div className="text-lg font-extrabold text-brand tracking-tight">
            ₹ {lakh(onRoadMin)} – {lakh(onRoadMax)} Lakh
          </div>
          <div className="text-[11px] text-muted">
            On-road in {city} · Ex-showroom {priceRange(model)}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-line text-[11px]">
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 text-muted">
              {model.isEV ? <Zap className="w-3 h-3" /> : <Fuel className="w-3 h-3" />}
              Fuel
            </span>
            <b className="text-text leading-snug">{model.fuels.join(' / ')}</b>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 text-muted">
              {model.isEV ? <MapPin className="w-3 h-3" /> : <Droplets className="w-3 h-3" />}
              {model.isEV ? 'Range' : 'Mileage'}
            </span>
            <b className="text-text leading-snug">{model.effText.replace(' range', '')}</b>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 text-muted">
              <Gauge className="w-3 h-3" />
              Power
            </span>
            <b className="text-text leading-snug">{model.powerText}</b>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="inline-flex items-center gap-1.5 text-muted hover:text-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isCmp}
              onChange={() => toggleCompare(base.id, `${model.name} ${base.name}`)}
              className="rounded accent-brand w-3.5 h-3.5 cursor-pointer"
            />
            Compare
          </label>
          <Link to={`${url}#variants`} className="text-brand font-semibold hover:underline">
            View variants →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ModelRow({ model }) {
  const { city, favs, toggleFav, compare, toggleCompare } = useApp();
  const base = model.variants[0];
  const isFav = favs.has(model.id);
  const isCmp = compare.includes(base.id);
  const url = `/model/${model.id}`;

  const onRoadMin = onRoadPrice(model.min, model.isEV);
  const onRoadMax = onRoadPrice(model.max, model.isEV);

  return (
    <article
      className={`group flex flex-col md:flex-row bg-surface border rounded-2xl overflow-hidden transition-colors ${
        model.sponsored ? 'border-ad/50' : 'border-line hover:border-brand/60'
      }`}
    >
      <Link
        to={url}
        className="relative md:w-68 h-48 md:h-auto shrink-0 flex items-center justify-center overflow-hidden bg-surface-2"
        aria-label={model.full}
      >
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          {model.sponsored && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-ad-soft text-ad">
              Sponsored
            </span>
          )}
          {model.tag && (
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-brand text-white">
              {model.tag}
            </span>
          )}
          {model.isEV && (
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-accent text-white">
              EV
            </span>
          )}
        </div>
        <CarVisual model={model} imgClassName="w-full h-full object-cover" />
      </Link>

      <div className="flex-1 p-5 flex flex-col justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold text-muted uppercase tracking-widest">{model.brandName}</div>
          <div className="flex flex-wrap items-center gap-3 mt-0.5">
            <h3 className="text-lg font-bold text-text">
              <Link to={url} className="hover:text-brand transition-colors">
                {model.name}
              </Link>
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {model.rating} <span className="text-muted font-normal">({model.reviews} reviews)</span>
            </span>
            {model.ncap > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-accent-soft text-accent">
                <Shield className="w-3 h-3" /> {model.ncap}★ NCAP
              </span>
            ) : (
              <span className="text-xs text-muted">NCAP: not tested</span>
            )}
          </div>
        </div>

        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          <li className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-muted">
              {model.isEV ? <MapPin className="w-3.5 h-3.5" /> : <Droplets className="w-3.5 h-3.5" />}
              {model.isEV ? 'Range' : 'Mileage'}
            </span>
            <b className="text-text">{model.effText.replace(' range', '')}</b>
          </li>
          <li className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-muted">
              <Gauge className="w-3.5 h-3.5" /> Power
            </span>
            <b className="text-text">{model.powerText}</b>
          </li>
          <li className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-muted">
              {model.isEV ? <Zap className="w-3.5 h-3.5" /> : <Fuel className="w-3.5 h-3.5" />}
              Fuel
            </span>
            <b className="text-text">{model.fuels.join(' / ')}</b>
          </li>
          <li className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-muted">
              <Cog className="w-3.5 h-3.5" /> Gearbox
            </span>
            <b className="text-text">{model.transText}</b>
          </li>
          <li className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-muted">
              <Armchair className="w-3.5 h-3.5" /> Seats
            </span>
            <b className="text-text">{model.seats}</b>
          </li>
        </ul>

        <Link to={`${url}#variants`} className="text-xs font-semibold text-brand hover:underline w-fit">
          {model.variants.length} variants
          {model.engines.length > 1 ? ` · ${model.engines.length} engine options` : ''} →
        </Link>
      </div>

      <div className="md:w-56 p-5 border-t md:border-t-0 md:border-l border-line bg-surface-2/50 flex flex-col justify-between gap-3 shrink-0">
        <div>
          <div className="text-lg font-extrabold text-brand">₹ {lakh(onRoadMin)} – {lakh(onRoadMax)} Lakh</div>
          <div className="text-xs text-muted">On-road in {city}</div>
          <div className="text-[11px] text-muted mt-0.5">Ex-showroom {price(model.min)}+</div>
        </div>
        <div className="space-y-2.5">
          <Link
            to={url}
            className="block w-full py-2 px-3 rounded-xl bg-brand hover:bg-brand-dark text-white text-center font-semibold text-xs transition-colors"
          >
            Explore model →
          </Link>
          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-1.5 text-muted hover:text-text cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCmp}
                onChange={() => toggleCompare(base.id, `${model.name} ${base.name}`)}
                className="rounded accent-brand w-3.5 h-3.5 cursor-pointer"
              />
              Compare
            </label>
            <button
              type="button"
              onClick={() => toggleFav(model.id, model.name)}
              aria-label={`Save ${model.name}`}
              className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                isFav ? 'bg-brand text-white border-brand' : 'bg-surface text-muted border-line hover:text-brand'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
