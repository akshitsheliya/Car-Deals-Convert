import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Star, Shield, Bookmark, MapPin, Check, X, ThumbsUp, ChevronDown, ChevronUp,
  ExternalLink, Clock, Gift, Phone, Pencil
} from 'lucide-react';
import { getModel, getBrand, TIER_FEATURES, OFFERS } from '../data/cars';
import { getDealersForModel, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import { priceRange, lakh, inr, onRoadPrice } from '../utils/format';
import { specGroups, analyseModel, getSampleReviews } from '../utils/specs';
import { useLockBodyScroll } from '../utils/useLockBodyScroll';
import CarMediaGallery from '../components/CarMediaGallery';
import BrandLogo from '../components/BrandLogo';
import EmiOfferBox from '../components/EmiOfferBox';
import CarVisual from '../components/CarVisual';
import CustomSelect from '../components/CustomSelect';
import VariantFilterBar, {
  EMPTY_VARIANT_FILTERS,
  variantMatchesAdvancedFilters
} from '../components/VariantFilterBar';
import { TYPO } from '../styles/typography';

export default function ModelDetailPage() {
  const { id } = useParams();
  const model = getModel(id) || getModel('dzire');
  const brand = getBrand(model.brand);
  const { city, setCity, favs, toggleFav, compare, toggleCompare, openLead, setCityModalOpen, showToast } = useApp();

  const [breakupOpen, setBreakupOpen] = useState(false);
  const [engFilter, setEngFilter] = useState('');
  const [transFilter, setTransFilter] = useState('');
  const [advFilters, setAdvFilters] = useState(EMPTY_VARIANT_FILTERS);
  const [activeSpecTab, setActiveSpecTab] = useState('engine');
  const [helpfulIds, setHelpfulIds] = useState({});
  const [selectedVariantId, setSelectedVariantId] = useState(model.variants[0]?.id || '');
  const [expandedTrims, setExpandedTrims] = useState({});
  const [stickyVisible, setStickyVisible] = useState(false);
  const heroCardRef = useRef(null);
  useLockBodyScroll(breakupOpen);

  useEffect(() => {
    setSelectedVariantId(model.variants[0]?.id || '');
    setExpandedTrims({});
    setEngFilter('');
    setTransFilter('');
    setAdvFilters(EMPTY_VARIANT_FILTERS);
  }, [model.id]);

  useEffect(() => {
    const el = heroCardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 120);
      },
      { threshold: 0, rootMargin: '-120px 0px 0px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [model.id]);

  const baseVariant = model.variants[0];
  const activeVariant = useMemo(
    () => model.variants.find((v) => v.id === selectedVariantId) || baseVariant,
    [model.variants, selectedVariantId, baseVariant]
  );
  const activeVariantOnRoad = onRoadPrice(activeVariant.price, model.isEV);
  const isFav = favs.has(model.id);
  const isCmp = compare.includes(baseVariant.id);

  const onRoadMin = onRoadPrice(model.min, model.isEV);
  const onRoadMax = onRoadPrice(model.max, model.isEV);

  const filteredVariants = useMemo(() => {
    return model.variants.filter((v) => {
      if (engFilter && v.engine.key !== engFilter) return false;
      if (transFilter === 'MT' && v.trans !== 'MT') return false;
      if (transFilter === 'AUTO' && v.trans === 'MT') return false;
      if (!variantMatchesAdvancedFilters(v, model, advFilters)) return false;
      return true;
    });
  }, [model, engFilter, transFilter, advFilters]);

  const resetAllVariantFilters = () => {
    setEngFilter('');
    setTransFilter('');
    setAdvFilters(EMPTY_VARIANT_FILTERS);
  };

  const modelOffers = useMemo(
    () =>
      OFFERS.filter(([mid]) => mid === model.id).map(([, dealer, area, till, items]) => ({
        dealer,
        area,
        till: new Date(till + 'T00:00:00'),
        items,
        total: items.reduce((t, [, , a]) => t + a, 0),
      })),
    [model.id]
  );

  const dealers = useMemo(() => getDealersForModel(model, city), [model, city]);
  const hrs = getOpenState();

  const analysis = useMemo(() => analyseModel(model), [model]);
  const reviews = useMemo(() => getSampleReviews(model), [model]);
  const baseSpecs = useMemo(() => specGroups(baseVariant), [baseVariant]);

  const featureSrc = model.features || TIER_FEATURES;
  const getTierAdds = (t) => {
    if (model.trimAdds) return model.trimAdds[t] || [];
    if (t === 0) {
      const baseFeats = [
        `${Array.isArray(model.airbags) ? model.airbags[0] : model.airbags} Airbags`,
        'ABS with EBD',
        model.ncap ? `${model.ncap}★ NCAP Safety` : 'Dual Front Pretensioners',
        model.transText,
        model.effText,
      ];
      Object.values(featureSrc).forEach((rows) =>
        rows.forEach(([label, vals]) => {
          if (vals[0] === 1 || (typeof vals[0] === 'string' && vals[0])) {
            baseFeats.push(vals[0] === 1 ? label : `${label} (${vals[0]})`);
          }
        })
      );
      return baseFeats.slice(0, 10);
    }
    const out = [];
    Object.values(featureSrc).forEach((rows) =>
      rows.forEach(([label, vals]) => {
        if (vals[t] !== vals[t - 1] && vals[t]) out.push(vals[t] === 1 ? label : `${label}: ${vals[t]}`);
      })
    );
    return out;
  };

  // Group filtered variants cleanly by trim (CarWale Style)
  const trimGroups = useMemo(() => {
    const map = new Map();
    filteredVariants.forEach((v) => {
      const key = v.trim || v.name;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(v);
    });
    return Array.from(map.entries()).map(([trim, vars]) => {
      const trimIdx = Math.max(0, model.trims.indexOf(trim));
      const minP = Math.min(...vars.map((v) => onRoadPrice(v.price, model.isEV)));
      const maxP = Math.max(...vars.map((v) => onRoadPrice(v.price, model.isEV)));
      return { trim, variants: vars, trimIdx, minOnRoad: minP, maxOnRoad: maxP };
    });
  }, [filteredVariants, model.trims, model.isEV]);

  const topCities = useMemo(() => {
    const defaults = ['Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Aligarh'];
    return defaults.includes(city) ? defaults : [city, ...defaults.slice(0, 4)];
  }, [city]);

  const primaryDealer = dealers[0];
  const topOffer = modelOffers[0];

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      {/* Sticky Scrolled Top Bar (CarWale Style: Small car image + name + price + Variant + City + CTA) */}
      {stickyVisible && (
        <div className="fixed top-[68px] inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-b border-line shadow-sm">
          <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-10 rounded-lg bg-surface-2 border border-line/70 overflow-hidden shrink-0 flex items-center justify-center">
                <CarVisual model={model} useCutout imgClassName="w-full h-full object-contain p-0.5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold text-text truncate">{model.full}</div>
                <div className="text-xs text-muted truncate">
                  <b className="text-text font-bold">₹ {lakh(activeVariantOnRoad)} Lakh</b>{' '}
                  <span>On-Road Price, {city}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="hidden md:block w-48">
                <CustomSelect
                  value={activeVariant.id}
                  onChange={(val) => {
                    setSelectedVariantId(val);
                    const sec = document.getElementById('variants');
                    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
                  }}
                  ariaLabel="Select variant"
                  buttonClassName="py-1.5 text-xs"
                  options={model.variants.map((v) => ({
                    value: v.id,
                    label: `${v.name} (₹ ${lakh(onRoadPrice(v.price, model.isEV))} L)`,
                  }))}
                />
              </div>

              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-surface-2/60 hover:border-brand text-xs font-semibold text-text cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-brand" /> {city}
              </button>

              <button
                type="button"
                onClick={() =>
                  openLead(
                    `${model.full} ${activeVariant.name} offers`,
                    `Get latest dealer offers, cashback & on-road quotes in ${city}.`
                  )
                }
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Get Offers from Dealers
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section with CarWale-Style Categorized Gallery */}
      <div
        ref={heroCardRef}
        className="grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-6 lg:gap-8 bg-surface border border-line rounded-2xl p-5 sm:p-6"
      >
        <div className="lg:col-span-6">
          <CarMediaGallery car={model} />
        </div>

        {/* Info — Clean, Compact Senior UI Hierarchy */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted mb-1">
            <Link to={`/brand/${brand.slug}`} className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-brand transition-colors">
              <BrandLogo brand={brand} size={20} />
              <span>{brand.name}</span>
            </Link>
            <span className="text-line">•</span>
            <span className="inline-flex items-center gap-1 font-semibold text-text">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current" /> {model.rating}
            </span>
            <span>({model.reviews} reviews)</span>
            {model.ncap > 0 && (
              <>
                <span className="text-line">•</span>
                <span className="inline-flex items-center gap-1 text-accent font-medium">
                  <Shield className="w-3.5 h-3.5" /> {model.ncap}★ NCAP
                </span>
              </>
            )}
            {model.tag && (
              <span className="px-2 py-0.5 rounded bg-brand-soft text-brand text-[11px] font-semibold">
                {model.tag}
              </span>
            )}
          </div>

          <h1 className={TYPO.pageTitle}>{model.full}</h1>

          {/* Price Block — Direct Clean Typography (No Nested Card) */}
          <div className="mt-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xl sm:text-[23px] font-bold text-text tracking-tight">
                ₹ {lakh(onRoadMin)} – {lakh(onRoadMax)} Lakh
              </span>
              <button
                type="button"
                onClick={() => setBreakupOpen(true)}
                className="text-xs sm:text-[13px] font-medium text-brand hover:underline cursor-pointer"
              >
                View Price Breakup
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted mt-1">
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1 hover:text-brand cursor-pointer"
              >
                <span>On-Road Price,</span>
                <span className="font-medium text-text underline decoration-dotted underline-offset-4">
                  {city}
                </span>
                <Pencil className="w-3 h-3 text-muted" />
              </button>
              <span className="text-line">•</span>
              <span>Ex-showroom {priceRange(model)} · {model.variants.length} variants</span>
            </div>
          </div>

          <EmiOfferBox model={model} onRoadLakhs={onRoadMin} compact className="mt-3.5" />

          {/* Clean Inline Key Specs Strip */}
          <div className="mt-3 pt-2.5 border-t border-line/70 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs">
            <span className="text-muted">
              Fuel <b className="font-medium text-text ml-0.5">{model.fuels.join(' / ')}</b>
            </span>
            <span className="text-line">|</span>
            <span className="text-muted">
              {model.isEV ? 'Range' : 'Mileage'} <b className="font-medium text-text ml-0.5">{model.effText}</b>
            </span>
            <span className="text-line">|</span>
            <span className="text-muted">
              Power <b className="font-medium text-text ml-0.5">{model.powerText}</b>
            </span>
            <span className="text-line">|</span>
            <span className="text-muted">
              Seats <b className="font-medium text-text ml-0.5">{model.seats}</b>
            </span>
          </div>

          {/* Sleek Compact Action Row */}
          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            <Link
              to={`/emi?m=${model.id}`}
              className="px-5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-semibold text-[13px] transition-colors inline-flex items-center justify-center"
            >
              Calculate EMI
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(baseVariant.id, `${model.name} ${baseVariant.name}`)}
              className={`px-4 py-2 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer ${
                isCmp ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-brand text-text'
              }`}
            >
              {isCmp ? 'In compare ✓' : '+ Add to compare'}
            </button>
            <button
              type="button"
              onClick={() => toggleFav(model.id, model.name)}
              aria-label="Save car"
              title={isFav ? 'Saved' : 'Save car'}
              className={`w-[36px] h-[36px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isFav ? 'bg-brand text-white border-brand' : 'border-line text-muted hover:text-brand hover:border-brand'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* CarWale-Style Price, Variants & Sidebar */}
      <div id="variants" className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Variants Column */}
        <section className="lg:col-span-8 bg-surface border border-line rounded-2xl overflow-hidden">
          <VariantFilterBar
            model={model}
            engFilter={engFilter}
            setEngFilter={setEngFilter}
            transFilter={transFilter}
            setTransFilter={setTransFilter}
            filterState={advFilters}
            setFilterState={setAdvFilters}
            onReset={resetAllVariantFilters}
          />

          {/* Variants Header Row */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-2 bg-surface">
            <h2 className="text-sm sm:text-base font-semibold text-text">
              {model.name} Variants{' '}
              <span className="text-muted font-normal">
                ({filteredVariants.length}
                {filteredVariants.length !== model.variants.length ? ` of ${model.variants.length}` : ''})
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-muted hover:text-brand cursor-pointer"
            >
              <span>
                On-Road Price, <span className="font-semibold text-text underline decoration-dotted underline-offset-4">{city}</span>
              </span>
              <Pencil className="w-3.5 h-3.5 text-brand" />
            </button>
          </div>

          {/* CarWale-Style Trim & Variant List with LEFT-SIDE Checkboxes */}
          <div className="divide-y divide-line">
            {trimGroups.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-text">No variants match your selected filters.</p>
                <p className="text-xs text-muted mt-1">Try removing one or more feature, fuel, or transmission filters.</p>
                <button
                  type="button"
                  onClick={resetAllVariantFilters}
                  className="mt-4 px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              trimGroups.map((grp, gi) => {
                const primaryV = grp.variants[0];
                const hasMulti = grp.variants.length > 1;
                const isExpanded = expandedTrims[grp.trim] ?? (gi === 0 && hasMulti);
                const isGroupCmp = compare.includes(primaryV.id);
                const tierFeats = getTierAdds(grp.trimIdx);
                const prevTrim = grp.trimIdx > 0 ? model.trims[grp.trimIdx - 1] : null;
                const priceLabel =
                  grp.minOnRoad === grp.maxOnRoad
                    ? `₹ ${lakh(grp.minOnRoad)} Lakh`
                    : `₹ ${lakh(grp.minOnRoad)} – ${lakh(grp.maxOnRoad)} Lakh`;
                const powertrainSummary = [...new Set(grp.variants.map((v) => v.fuel))].join(', ');

                return (
                  <div key={grp.trim} className="p-4 sm:px-6 sm:py-5">
                    {/* Top Header Row: Left Title + Compare | Right Price */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/variant/${primaryV.id}`}
                          className="text-base font-semibold text-brand hover:underline"
                        >
                          {model.name} {grp.trim}
                        </Link>

                        <div className="mt-1.5">
                          <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isGroupCmp}
                              onChange={() => toggleCompare(primaryV.id, `${model.name} ${primaryV.name}`)}
                              className="w-3.5 h-3.5 rounded accent-brand cursor-pointer"
                            />
                            <span className={isGroupCmp ? 'text-brand font-semibold' : 'text-muted hover:text-text'}>
                              Compare
                            </span>
                          </label>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-semibold text-text">{priceLabel}</div>
                        <div className="mt-1 flex items-center justify-end gap-3 text-xs font-medium">
                          <button
                            type="button"
                            onClick={() =>
                              openLead(
                                `${model.name} ${primaryV.name} offers`,
                                `Get dealer offers & on-road quote for ${model.name} ${grp.trim} in ${city}.`
                              )
                            }
                            className="text-brand hover:underline cursor-pointer"
                          >
                            Get Offers
                          </button>
                          {!hasMulti && (
                            <Link to={`/emi?v=${primaryV.id}`} className="text-muted hover:text-text">
                              EMI
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Key Features Summary */}
                    {tierFeats.length > 0 && (
                      <p className="mt-2.5 text-xs text-muted leading-relaxed">
                        <span className="text-text font-medium">
                          {prevTrim ? `Features over ${prevTrim}: ` : 'Key Features: '}
                        </span>
                        {tierFeats.join(' · ')}
                      </p>
                    )}

                    {/* Single-Variant Quick Spec Row OR Multi-Variant Accordion */}
                    {!hasMulti ? (
                      <div className="mt-3 px-3.5 py-2 rounded-xl bg-surface-2/50 border border-line/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-text">
                          {primaryV.fuel} {primaryV.engine.label} · {primaryV.transName} · {model.seats} STR ·{' '}
                          <span className="text-muted">{primaryV.mileageText}</span>
                        </span>
                        <Link
                          to={`/variant/${primaryV.id}`}
                          className="font-semibold text-brand hover:underline shrink-0"
                        >
                          View Specs →
                        </Link>
                      </div>
                    ) : isExpanded ? (
                      <div className="mt-3.5 rounded-xl border border-line bg-surface overflow-hidden">
                        <div className="divide-y divide-line">
                          {grp.variants.map((v) => {
                            const vOnRoad = onRoadPrice(v.price, model.isEV);
                            const vCmp = compare.includes(v.id);
                            return (
                              <div
                                key={v.id}
                                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-surface-2/40 transition-colors"
                              >
                                <div className="flex items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={vCmp}
                                    aria-label={`Compare ${v.name}`}
                                    onChange={() => toggleCompare(v.id, `${model.name} ${v.name}`)}
                                    className="mt-0.5 w-3.5 h-3.5 rounded accent-brand cursor-pointer shrink-0"
                                  />
                                  <div>
                                    <Link
                                      to={`/variant/${v.id}`}
                                      className="text-[13px] font-semibold text-text hover:text-brand"
                                    >
                                      {v.fuel} · {v.transName}
                                      <span className="text-muted font-normal"> ({v.name})</span>
                                    </Link>
                                    <div className="text-xs text-muted mt-0.5 flex flex-wrap items-center gap-2">
                                      <span>{v.engine.bhp} bhp</span>
                                      <span>·</span>
                                      <span>{v.engine.nm} Nm</span>
                                      <span>·</span>
                                      <span>{v.mileageText}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="sm:text-right pl-6 sm:pl-0 shrink-0">
                                  <div className="text-[13px] font-semibold text-text">₹ {lakh(vOnRoad)} Lakh</div>
                                  <div className="mt-0.5 flex sm:justify-end items-center gap-3 text-xs font-medium">
                                    <Link to={`/emi?v=${v.id}`} className="text-muted hover:text-text">
                                      EMI
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openLead(
                                          `${model.name} ${v.name}`,
                                          `Request best quote in ${city}.`
                                        )
                                      }
                                      className="text-brand hover:underline cursor-pointer"
                                    >
                                      Get Offers
                                    </button>
                                    <Link to={`/variant/${v.id}`} className="text-text hover:text-brand">
                                      Specs →
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTrims((prev) => ({ ...prev, [grp.trim]: false }))
                          }
                          className="w-full py-2 bg-surface-2/60 hover:bg-brand-soft/60 border-t border-line text-xs font-semibold text-brand flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          Collapse <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedTrims((prev) => ({ ...prev, [grp.trim]: true }))
                        }
                        className="w-full mt-3.5 py-2 px-3 rounded-xl border border-line/80 bg-surface-2/40 hover:bg-brand-soft/60 hover:border-brand/40 text-xs font-semibold text-text hover:text-brand flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>
                          View {grp.variants.length} Variants
                          {powertrainSummary && (
                            <span className="font-normal text-muted"> ({powertrainSummary})</span>
                          )}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-brand" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Sidebar Column (CarWale Style Showroom Card + City Prices) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Authorized Showroom Deal Card */}
          <div className="rounded-3xl border border-brand/25 bg-brand-soft/40 p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandLogo brand={brand} size={32} framed={false} />
              <div>
                <h3 className="text-sm font-extrabold text-text">
                  {primaryDealer ? primaryDealer.name : `${brand.name} Showroom`}
                </h3>
                {primaryDealer && (
                  <p className="text-xs text-muted flex items-center gap-1">
                    <Phone className="w-3 h-3 text-brand" /> {primaryDealer.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-4 space-y-3">
              <p className="text-xs text-muted leading-relaxed">
                Get in touch with Authorised {brand.name} Dealership in {city} for best buying options:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-text">
                <span>• Doorstep Demo</span>
                <span>• Offers &amp; Discounts</span>
                <span>• Lowest EMI</span>
                <span>• Exchange Benefits</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openLead(
                    `${model.full} Best Deal`,
                    `Connect with an authorised ${brand.name} dealer in ${city}.`
                  )
                }
                className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Get The Best Deal
              </button>
            </div>

            {topOffer && (
              <div className="mt-3 pt-3 border-t border-brand/15">
                <div className="text-xs font-bold text-text">{model.full} Offers</div>
                <p className="text-xs text-muted mt-1">
                  Save up to <b className="text-brand">{inr(topOffer.total)}</b> at {topOffer.dealer}.
                </p>
              </div>
            )}
          </div>

          {/* City-wise On-Road Prices Table */}
          <div className="rounded-3xl bg-surface border border-line p-5">
            <h3 className="text-base font-extrabold text-text mb-3">
              {model.name} Price in Top Cities
            </h3>
            <div className="divide-y divide-line text-xs">
              {topCities.map((cName) => {
                const cPrice = onRoadPrice(model.min, model.isEV);
                const isCurrent = cName === city;
                return (
                  <button
                    key={cName}
                    type="button"
                    onClick={() => setCity(cName)}
                    className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:text-brand cursor-pointer transition-colors"
                  >
                    <span className={isCurrent ? 'font-bold text-brand' : 'font-semibold text-text'}>
                      {cName}
                    </span>
                    <span className="font-bold text-muted">₹ {lakh(cPrice)} Lakh onwards</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Specs & Pros/Cons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        <section className="lg:col-span-7 bg-surface border border-line rounded-3xl p-6">
          <h2 className={`${TYPO.sectionTitle} mb-4`}>Key specifications</h2>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {baseSpecs.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => setActiveSpecTab(g.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  activeSpecTab === g.key ? 'bg-text text-surface' : 'bg-surface-2 text-muted hover:text-text'
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
          <dl className="divide-y divide-line text-sm">
            {(baseSpecs.find((g) => g.key === activeSpecTab) || baseSpecs[0]).rows.map((r) => (
              <div key={r.label} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-muted">{r.label}</dt>
                <dd className="font-semibold text-text text-right">{r.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lg:col-span-5 bg-surface border border-line rounded-3xl p-6 space-y-5">
          <div>
            <h2 className={TYPO.sectionTitle}>Expert verdict</h2>
            <p className="text-sm font-semibold text-brand mt-1">{analysis.headline}</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-xl bg-accent text-white font-extrabold text-lg">
                {analysis.expert10}/10
              </div>
              <span className="text-xs text-muted">CarOne data-driven score</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {analysis.cats.map(([, label, sc]) => (
              <div key={label} className="p-2.5 rounded-xl bg-surface-2/60 border border-line flex justify-between">
                <span className="text-muted">{label}</span>
                <b className="text-text">{sc}/5</b>
              </div>
            ))}
          </div>

          {(model.pros || model.cons) && (
            <div className="space-y-3 pt-2 border-t border-line text-xs">
              {model.pros && (
                <div>
                  <h3 className="font-bold text-accent mb-1.5">What&apos;s good</h3>
                  <ul className="space-y-1">
                    {model.pros.map((p) => (
                      <li key={p} className="flex items-start gap-1.5 text-text">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {model.cons && (
                <div>
                  <h3 className="font-bold text-brand mb-1.5">What could be better</h3>
                  <ul className="space-y-1">
                    {model.cons.map((c) => (
                      <li key={c} className="flex items-start gap-1.5 text-text">
                        <X className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Dealers in City */}
      <section className="mt-8 bg-surface border border-line rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className={TYPO.sectionTitle}>
              {model.name} dealers in <span className="text-brand">{city}</span>
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {dealers.length} authorised showrooms for test drives, quotes &amp; offers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line text-xs font-semibold hover:bg-surface-2 cursor-pointer self-start"
          >
            <MapPin className="w-3.5 h-3.5 text-brand" /> Change city
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dealers.map((d) => {
            const dPhoto = getDealerPhotos(d)[0];
            return (
              <article key={d.id} className="rounded-2xl border border-line hover:border-brand/60 bg-surface-2/30 overflow-hidden flex flex-col justify-between transition-colors">
                {dPhoto && (
                  <div className="h-32 bg-surface-2 overflow-hidden relative">
                    <img src={dPhoto.src} alt={d.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                      {d.distanceKm} km away
                    </span>
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <BrandLogo brand={d.brand} size={32} />
                      <div>
                        <Link to={d.url} className="text-sm font-bold text-text hover:text-brand block">
                          {d.name}
                        </Link>
                        <span className="text-[11px] text-accent font-medium">
                          Authorized {d.brand.name} {d.channel}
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
                    {d.offer && (
                      <div className="mt-2.5 p-2 rounded-xl bg-accent-soft text-accent text-xs font-semibold flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 shrink-0" />
                        Save up to {inr(d.offer.total)}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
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
                      className="px-3 py-2 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1 hover:border-brand transition-colors"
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

      {/* Owner Reviews */}
      <section className="mt-8 bg-surface border border-line rounded-3xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className={TYPO.sectionTitle}>Owner reviews</h2>
            <p className="text-xs text-muted">Sample owner experiences based on {model.full} specifications.</p>
          </div>
          <button
            type="button"
            onClick={() => showToast('Review submission is available when connected to a backend.')}
            className="px-4 py-2 rounded-xl border border-line text-xs font-semibold hover:bg-surface-2 cursor-pointer"
          >
            Write a review
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.map((r) => (
            <article key={r.id} className="p-4 rounded-2xl border border-line bg-surface-2/30 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" /> {r.rating}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface border border-line text-[10px] font-semibold text-muted">
                    Sample
                  </span>
                </div>
                <h3 className="text-sm font-bold text-text">{r.title}</h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{r.body}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line text-[11px] text-muted">
                <span>
                  {r.author} · {r.city}
                </span>
                <button
                  type="button"
                  onClick={() => setHelpfulIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}
                  className={`inline-flex items-center gap-1 cursor-pointer ${
                    helpfulIds[r.id] ? 'text-brand font-bold' : 'hover:text-text'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" /> {r.helpful + (helpfulIds[r.id] ? 1 : 0)}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Price Breakup Modal */}
      {breakupOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setBreakupOpen(false)}
        >
          <div
            className="bg-surface border border-line rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto overscroll-contain p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setBreakupOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-2 text-muted cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-text">{model.full} on-road price breakup</h3>
            <p className="text-xs text-muted mt-1">
              Estimated on-road prices in <b>{city}</b>. Includes approx. RTO, insurance and other charges
              {model.isEV ? ' (EV road tax waived)' : ''}.
            </p>
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-line text-muted uppercase">
                    <th className="py-2 pr-3">Variant</th>
                    <th className="py-2 px-3">Ex-showroom</th>
                    <th className="py-2 px-3">RTO</th>
                    <th className="py-2 px-3">Insurance</th>
                    <th className="py-2 pl-3 text-right">On-road</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {model.variants.map((v) => {
                    const ex = v.price * 1e5;
                    const rto = model.isEV ? 0 : ex * 0.09;
                    const ins = ex * 0.035;
                    const oth = ex * 0.01;
                    return (
                      <tr key={v.id}>
                        <td className="py-2.5 pr-3 font-semibold text-text">{v.name}</td>
                        <td className="py-2.5 px-3">{inr(ex)}</td>
                        <td className="py-2.5 px-3">{model.isEV ? 'Waived' : inr(rto)}</td>
                        <td className="py-2.5 px-3">{inr(ins)}</td>
                        <td className="py-2.5 pl-3 text-right font-extrabold text-brand">
                          {inr(ex + rto + ins + oth)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
