import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, SlidersHorizontal, RotateCcw, Car, Fuel, Zap, Flame, Leaf, Layers
} from 'lucide-react';
import CarLoader from '../components/CarLoader';
import { BRANDS, MODELS, BODY } from '../data/cars';
import { useApp } from '../context/AppContext';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import BrandLogo from '../components/BrandLogo';
import CustomSelect from '../components/CustomSelect';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';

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

export default function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { city } = useApp();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [body, setBody] = useState(searchParams.get('tab') === 'ev' ? '' : searchParams.get('body') || '');
  const [fuel, setFuel] = useState(searchParams.get('tab') === 'ev' ? 'Electric' : searchParams.get('fuel') || '');
  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [sort, setSort] = useState('popular');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const displayBrands = showAllBrands ? BRANDS.filter((b) => b.slug !== 'voltra') : activeBrands;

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
      <div className="mb-6">
        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand">Home</Link>
          <span>›</span>
          <b className="text-text">New cars</b>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
          New cars in India ({filtered.length})
        </h1>
        <p className="text-sm text-muted mt-1">
          On-road &amp; ex-showroom prices in {city}. Browse by brand or filter by budget, body type &amp; fuel.
        </p>
      </div>

      {/* Browse by brand FIRST */}
      <section className="mb-8 bg-surface border border-line rounded-3xl p-5 sm:p-6">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-text">Browse by brand</h2>
            <p className="text-xs text-muted">Click a carmaker to filter or explore its models and authorized dealers.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllBrands((s) => !s)}
            className="text-xs font-semibold text-brand hover:underline cursor-pointer shrink-0"
          >
            {showAllBrands ? 'Show fewer brands' : `Show all ${BRANDS.length - 1} brands →`}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {displayBrands.map((b) => (
            <Link
              key={b.slug}
              to={`/brand/${b.slug}`}
              className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-line bg-surface-2/30 hover:bg-surface hover:border-brand/60 transition-colors text-center"
            >
              <BrandLogo brand={b} size={72} />
              <span className="text-xs font-bold text-text">{b.name}</span>
            </Link>
          ))}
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
