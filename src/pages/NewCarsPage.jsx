import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { BRANDS, MODELS, BODY } from '../data/cars';
import { useApp } from '../context/AppContext';
import { ModelRow } from '../components/ModelCard';
import BrandLogo from '../components/BrandLogo';

export default function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favs, city } = useApp();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [body, setBody] = useState(searchParams.get('tab') === 'ev' ? '' : searchParams.get('body') || '');
  const [fuel, setFuel] = useState(searchParams.get('tab') === 'ev' ? 'Electric' : searchParams.get('fuel') || '');
  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [sort, setSort] = useState('popular');
  const [savedOnly, setSavedOnly] = useState(searchParams.get('saved') === '1');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const displayBrands = showAllBrands ? BRANDS.filter((b) => b.slug !== 'voltra') : activeBrands;

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const [lo, hi] = budget ? budget.split('-').map(Number) : [0, Infinity];
    const list = MODELS.filter((m) => {
      if (savedOnly && !favs.has(m.id)) return false;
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
  }, [q, brand, body, fuel, budget, sort, savedOnly, favs]);

  const resetAll = () => {
    setQ('');
    setBrand('');
    setBody('');
    setFuel('');
    setBudget('');
    setSavedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand">Home</Link>
          <span>›</span>
          <b className="text-text">New cars</b>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
          {savedOnly ? 'Your saved new cars' : `New cars in India (${filtered.length})`}
        </h1>
        <p className="text-sm text-muted mt-1">
          Ex-showroom prices in {city}. Filter by brand, budget, body type or fuel.
        </p>
      </div>

      {/* Filters bar */}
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

        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="px-3 py-2 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none"
        >
          <option value="">All brands</option>
          {activeBrands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="px-3 py-2 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none"
        >
          <option value="">Any budget</option>
          <option value="0-8">Under ₹8 Lakh</option>
          <option value="8-15">₹8 – 15 Lakh</option>
          <option value="15-25">₹15 – 25 Lakh</option>
          <option value="25-999">Above ₹25 Lakh</option>
        </select>

        <select
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="px-3 py-2 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none"
        >
          <option value="">All body types</option>
          {Object.entries(BODY).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          className="px-3 py-2 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none"
        >
          <option value="">All fuels</option>
          {['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'].map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Showing {filtered.length} {filtered.length === 1 ? 'model' : 'models'}
          </span>
          {(q || brand || body || fuel || budget || savedOnly) && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-text cursor-pointer">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
              className="accent-brand rounded"
            />
            Saved only ({favs.size})
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-semibold text-text focus:outline-none"
          >
            <option value="popular">Sort: Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((m) => (
            <ModelRow key={m.id} model={m} />
          ))}
        </div>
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

      {/* Brands directory */}
      <section className="mt-14 pt-10 border-t border-line">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-text">Browse by brand</h2>
            <p className="text-sm text-muted">Explore models and authorised dealers for each carmaker.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllBrands((s) => !s)}
            className="text-xs font-semibold text-brand hover:underline cursor-pointer"
          >
            {showAllBrands ? 'Show fewer brands' : `Show all ${BRANDS.length - 1} brands →`}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {displayBrands.map((b) => (
            <Link
              key={b.slug}
              to={`/brand/${b.slug}`}
              className="flex flex-col items-center gap-2 p-3.5 rounded-2xl border border-line bg-surface hover:border-brand/40 transition text-center"
            >
              <BrandLogo brand={b} size={44} />
              <span className="text-xs font-bold text-text">{b.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
