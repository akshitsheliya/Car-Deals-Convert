import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, SlidersHorizontal, RotateCcw, Car, Fuel, Zap, Flame, Leaf, Layers, ChevronRight
} from 'lucide-react';
import CarLoader from '../components/CarLoader';
import { BRANDS, MODELS, BODY } from '../data/cars';
import { useApp } from '../context/AppContext';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import BrandLogo from '../components/BrandLogo';
import CustomSelect from '../components/CustomSelect';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import { TYPO } from '../styles/typography';
import { PageHeader, SectionHeader } from '../components/SectionHeader';

const BODY_ICONS = {
  hatchback: Car,
  sedan: Car,
  suv: Car,
  muv: Car,
};

const FUEL_ICONS = {
  Petrol: { icon: Fuel, color: 'text-amber-600' },
  Diesel: { icon: Fuel, color: 'text-slate-700' },
  CNG: { icon: Flame, color: 'text-emerald-600' },
  Hybrid: { icon: Leaf, color: 'text-teal-600' },
  Electric: { icon: Zap, color: 'text-brand' },
};

const BRAND_DISPLAY_ORDER = [
  'maruti-suzuki',
  // Ultra-luxury & exotic high-segment brands first (high-to-low price tier)
  'rolls-royce',
  'ferrari',
  'lamborghini',
  'bentley',
  'aston-martin',
  'maserati',
  'porsche',
  'land-rover',
  'mercedes-benz',
  'bmw',
  'audi',
  // Extended luxury, performance & premium brands
  'mclaren',
  'jaguar',
  'lotus',
  'lexus',
  'volvo',
  'tesla',
  'mini',
  'jeep',
  'byd',
  'denza',
  'mg',
  'volkswagen',
  'skoda',
  'isuzu',
  'vinfast',
  // Mainstream brands placed lower
  'toyota',
  'honda',
  'mahindra',
  'kia',
  'hyundai',
  'tata',
  'citroen',
  'nissan',
  'force-motors',
  'renault',
  'jsw',
];

export default function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { city, openLead } = useApp();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [body, setBody] = useState(searchParams.get('tab') === 'ev' ? '' : searchParams.get('body') || '');
  const [fuel, setFuel] = useState(searchParams.get('tab') === 'ev' ? 'Electric' : searchParams.get('fuel') || '');
  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [sort, setSort] = useState('popular');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const orderedBrands = useMemo(() => {
    const bySlug = Object.fromEntries(BRANDS.filter((b) => b.slug !== 'voltra').map((b) => [b.slug, b]));
    const ordered = BRAND_DISPLAY_ORDER.map((slug) => bySlug[slug]).filter(Boolean);
    const orderedSet = new Set(BRAND_DISPLAY_ORDER);
    const remaining = BRANDS.filter((b) => b.slug !== 'voltra' && !orderedSet.has(b.slug));
    const all = [...ordered, ...remaining];
    return { primary: all.slice(0, 12), all };
  }, []);
  const displayBrands = showAllBrands ? orderedBrands.all : orderedBrands.primary;

  const filterKey = `${q}-${brand}-${body}-${fuel}-${budget}-${sort}`;
  const isFiltering = useFilterLoading(filterKey, 320);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const [lo, hi] = budget ? budget.split('-').map(Number) : [0, Infinity];
    const list = MODELS.filter((m) => {
      if (query && !m.full.toLowerCase().includes(query)) return false;
      if (brand && m.brand !== brand) return false;
      if (body && m.body !== body) return false;
      if (fuel && !m.fuels.includes(fuel)) return false;
      if (budget && !(m.min < hi && m.max >= lo)) return false;
      return true;
    });
    if (sort === 'price-asc') return [...list].sort((a, b) => a.min - b.min);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.min - a.min);
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => b.reviews - a.reviews);
  }, [q, brand, body, fuel, budget, sort]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(filtered.length, {
    pageSize: 10,
    resetKey: filterKey,
    repeatWhenExhausted: true,
  });

  const shownModels = useMemo(() => repeatSlice(filtered, visibleCount), [filtered, visibleCount]);

  const resetAll = () => {
    setQ('');
    setBrand('');
    setBody('');
    setFuel('');
    setBudget('');
    setSearchParams({});
  };

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <PageHeader
        title={`New cars in India (${filtered.length})`}
        description={`On-road & ex-showroom prices in ${city}. Browse by brand or filter by budget, body type & fuel.`}
      />

      {/* All Brands Grid (CarWale Style) */}
      <section className="mb-8">
        <SectionHeader
          title="All Brands"
          className="mb-3"
          right={<p className="text-xs font-normal text-muted hidden sm:block">Select a brand to view its cars &amp; dealers</p>}
        />
        <div className="bg-surface border border-line rounded-2xl overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 bg-surface -mr-px -mb-px">
            {displayBrands.map((b) => (
              <Link
                key={b.slug}
                to={`/brand/${b.slug}`}
                className="bg-surface hover:bg-surface-2/60 border-r border-b border-line py-6 px-3 flex flex-col items-center justify-center gap-3 text-center transition-colors"
              >
                <BrandLogo brand={b} size={88} height={48} framed={false} />
                <span className={TYPO.itemLabel}>{b.name}</span>
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAllBrands((s) => !s)}
            className={`relative z-10 w-full py-3.5 bg-surface hover:bg-surface-2/70 border-t border-line text-center ${TYPO.linkBtn}`}
          >
            {showAllBrands ? 'View Less Brands' : 'View More Brands'}
          </button>
        </div>
      </section>

      {/* Sponsored Leaderboard Ad Banner (CarWale Proportions) */}
      <section className="mb-8" aria-label="Sponsored advertisement">
        <div
          onClick={() =>
            openLead(
              'Mahindra BE 6 — Festive Celebration Offer',
              `Unlock special price & exchange bonus in ${city}. Limited period offer.`
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLead(
                'Mahindra BE 6 — Festive Celebration Offer',
                `Unlock special price & exchange bonus in ${city}. Limited period offer.`
              );
            }
          }}
          className="relative rounded-xl overflow-hidden border border-amber-500/25 bg-gradient-to-r from-[#1a0b0f] via-[#2b141a] to-[#19110a] text-white px-5 sm:px-7 py-4 sm:py-0 sm:h-[112px] flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer group"
        >
          {/* Ambient studio glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.16),transparent_65%)]"
          />

          {/* Left Copy */}
          <div className="relative z-10 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-0.5">
              <span>✦</span> Mahindra Electric · Special Offer
            </div>
            <div className="text-lg sm:text-xl font-black tracking-tight text-amber-100 leading-tight">
              MORE TO CELEBRATE
            </div>
            <div className="text-xs text-white/75 mt-0.5">
              Drive home the born-electric BE 6 with instant festive benefits
            </div>
          </div>

          {/* Center Cutout Car */}
          <div className="relative z-10 shrink-0 flex items-center justify-center">
            <img
              src="/assets/cars/cut/be6.webp"
              alt="Mahindra BE 6 Offer"
              className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
            />
          </div>

          {/* Right Offer Chips & CTA */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 shrink-0">
            <div className="flex items-center rounded-lg bg-amber-400/15 border border-amber-400/35 px-3 py-1.5 divide-x divide-amber-400/25">
              <div className="pr-3">
                <span className="block text-[9px] uppercase tracking-wider text-amber-200/80">Special Price</span>
                <b className="text-xs sm:text-sm font-extrabold text-amber-300">₹ 18.90 Lakh*</b>
              </div>
              <div className="pl-3">
                <span className="block text-[9px] uppercase tracking-wider text-amber-200/80">Cashback Benefit</span>
                <b className="text-xs sm:text-sm font-extrabold text-amber-300">Up to ₹ 75,000</b>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-amber-400 group-hover:bg-amber-300 text-zinc-950 text-xs font-extrabold tracking-wide transition-colors">
              BOOK NOW <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Ad Indicator Tag */}
          <span className="absolute bottom-1.5 right-2.5 z-10 px-1.5 py-0.5 rounded bg-black/55 border border-white/15 text-[9px] font-semibold text-white/75 uppercase tracking-wider">
            Ad
          </span>
        </div>
      </section>

      {/* Filters bar with icons in Brand, Body Type & Fuel */}
      <div className="bg-surface border border-line rounded-2xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search car or brand..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none focus:border-brand"
          />
        </div>

        <CustomSelect
          value={brand}
          onChange={setBrand}
          searchable
          ariaLabel="Filter by brand"
          buttonClassName="py-2"
          options={[
            { value: '', label: 'All brands', icon: <Layers className="w-4 h-4 text-muted" /> },
            ...activeBrands.map((b) => ({
              value: b.slug,
              label: b.name,
              icon: <BrandLogo brand={b} size={20} />,
            })),
          ]}
        />

        <CustomSelect
          value={budget}
          onChange={setBudget}
          ariaLabel="Filter by budget"
          buttonClassName="py-2"
          options={[
            { value: '', label: 'Any budget' },
            { value: '0-8', label: 'Under ₹8 Lakh' },
            { value: '8-15', label: '₹8 – 15 Lakh' },
            { value: '15-25', label: '₹15 – 25 Lakh' },
            { value: '25-999', label: 'Above ₹25 Lakh' },
          ]}
        />

        <CustomSelect
          value={body}
          onChange={setBody}
          ariaLabel="Filter by body type"
          buttonClassName="py-2"
          options={[
            { value: '', label: 'All body types', icon: <Car className="w-4 h-4 text-muted" /> },
            ...Object.entries(BODY).map(([k, v]) => {
              const IconComp = BODY_ICONS[k] || Car;
              return { value: k, label: v, icon: <IconComp className="w-4 h-4 text-brand" /> };
            }),
          ]}
        />

        <CustomSelect
          value={fuel}
          onChange={setFuel}
          ariaLabel="Filter by fuel"
          buttonClassName="py-2"
          options={[
            { value: '', label: 'All fuels', icon: <Fuel className="w-4 h-4 text-muted" /> },
            ...['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'].map((f) => {
              const cfg = FUEL_ICONS[f] || { icon: Fuel, color: 'text-muted' };
              const IconComp = cfg.icon;
              return { value: f, label: f, icon: <IconComp className={`w-4 h-4 ${cfg.color}`} /> };
            }),
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Showing {Math.min(visibleCount, filtered.length)} of {filtered.length}{' '}
            {filtered.length === 1 ? 'model' : 'models'}
          </span>
          {(q || brand || body || fuel || budget) && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <CustomSelect
          value={sort}
          onChange={setSort}
          ariaLabel="Sort cars"
          className="w-44"
          buttonClassName="py-1.5 bg-surface text-xs font-semibold"
          options={[
            { value: 'popular', label: 'Sort: Popular' },
            { value: 'price-asc', label: 'Price: Low to High' },
            { value: 'price-desc', label: 'Price: High to Low' },
            { value: 'rating', label: 'Highest rated' },
          ]}
        />
      </div>

      {isFiltering ? (
        <div className="bg-surface border border-line rounded-3xl p-12 flex items-center justify-center">
          <CarLoader size="lg" label="Updating car results..." />
        </div>
      ) : filtered.length > 0 ? (
        <>
          <div className="space-y-6">
            {shownModels.map((m, idx) => (
              <ShowcaseCarCard key={`${m.id}-${idx}`} model={m} />
            ))}
          </div>
          <InfiniteLoader
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            sentinelRef={sentinelRef}
            shownCount={shownModels.length}
            totalCount={totalItems}
          />
        </>
      ) : (
        <div className="bg-surface border border-line rounded-2xl p-12 text-center">
          <p className="text-muted mb-3">No cars match your current filters.</p>
          <button
            type="button"
            onClick={resetAll}
            className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold cursor-pointer"
          >
            Show all cars
          </button>
        </div>
      )}
    </div>
  );
}
