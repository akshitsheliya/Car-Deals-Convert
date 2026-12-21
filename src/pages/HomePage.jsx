import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ShieldCheck, Car, Store, GitCompare, Calculator, Tag, Sparkles,
  Star, Wallet, Calendar, ChevronLeft, ChevronRight, Pause, Play, ArrowRight,
  MapPin, CheckCircle2, Clock, Phone, Navigation, Loader2, Gift
} from 'lucide-react';
import { BRANDS, MODELS, UPCOMING, OFFERS, getModel } from '../data/cars';
import { HOME_BANNERS, getModelGallery } from '../data/media';
import { getRoster, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp } from '../context/AppContext';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import { useInfiniteList, InfiniteLoader } from '../components/InfiniteScroll';
import CarVisual from '../components/CarVisual';
import BrandLogo from '../components/BrandLogo';
import SmoothImage from '../components/SmoothImage';
import CustomSelect from '../components/CustomSelect';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import { price, priceRange, inr, lakh, onRoadPrice } from '../utils/format';

const FEATURED_IDS = [
  'voltra-x7', 'creta', 'nexon', 'swift', 'nexon-ev', 'city', 'xuv3xo', 'dzire',
  'hycross', 'scorpio-n', 'seltos', 'windsor', 'brezza', 'ertiga', 'slavia', 'be6',
  'punch', 'fronx', 'i20', 'victoris',
];

const LAUNCHED_IDS = ['be6', 'xuv3xo', 'dzire', 'victoris', 'e-vitara'];

const TABS = [
  ['all', 'All'],
  ['suv', 'SUV'],
  ['hatchback', 'Hatchback'],
  ['sedan', 'Sedan'],
  ['muv', 'MUV / 7-seater'],
  ['ev', 'Electric'],
];

const BUDGET_BUCKETS = [
  { label: 'Under ₹8 Lakh', sub: 'Hatchbacks & compact SUVs', range: '0-8', count: MODELS.filter((m) => m.min < 8).length },
  { label: '₹8 – 15 Lakh', sub: 'Mid-size SUVs & sedans', range: '8-15', count: MODELS.filter((m) => m.min < 15 && m.max >= 8).length },
  { label: '₹15 – 25 Lakh', sub: 'Premium SUVs & EVs', range: '15-25', count: MODELS.filter((m) => m.min < 25 && m.max >= 15).length },
  { label: 'Above ₹25 Lakh', sub: 'Flagship & 7-seaters', range: '25-999', count: MODELS.filter((m) => m.max >= 25).length },
];

const NEWS = [
  { cat: 'Launch', title: 'Mahindra BE 6 deliveries begin across 30 cities', time: '2 hours ago', to: '/model/be6', modelId: 'be6' },
  { cat: 'First drive', title: 'Hyundai Creta 2026 review: still the benchmark?', time: '6 hours ago', to: '/model/creta', modelId: 'creta' },
  { cat: 'Comparison', title: 'Dzire LXi vs VXi: is the extra ₹ 96,000 worth it?', time: 'Yesterday', to: '/compare?v=dzire--lxi,dzire--vxi', modelId: 'dzire' },
  { cat: 'EV', title: 'Five electric cars under ₹ 20 Lakh with 400+ km range', time: '2 days ago', to: '/new-cars?tab=ev', modelId: 'nexon-ev' },
];

export default function HomePage() {
  const { city, openImageViewer } = useApp();
  const navigate = useNavigate();

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || HOME_BANNERS.length <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % HOME_BANNERS.length), 6000);
    return () => clearInterval(t);
  }, [paused]);

  const [query, setQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [carTab, setCarTab] = useState('all');
  const [upTab, setUpTab] = useState('launched');

  const tabLoading = useFilterLoading(`${carTab}-${budget}`, 320);
  const upLoading = useFilterLoading(upTab, 280);

  const featuredModels = useMemo(() => FEATURED_IDS.map(getModel).filter(Boolean), []);
  const launchedModels = useMemo(() => LAUNCHED_IDS.map(getModel).filter(Boolean), []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MODELS.filter((m) => m.full.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    const [lo, hi] = budget ? budget.split('-').map(Number) : [0, Infinity];
    const pool = q ? MODELS : featuredModels;
    return pool.filter(
      (c) =>
        (carTab === 'all' || (carTab === 'ev' ? c.isEV : c.body === carTab)) &&
        (!q || c.full.toLowerCase().includes(q)) &&
        (!budget || (c.min < hi && c.max >= lo))
    );
  }, [carTab, query, budget, featuredModels]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef } = useInfiniteList(filteredCars.length, {
    pageSize: 10,
    resetKey: `${carTab}-${query}-${budget}`,
  });

  const popularBrands = useMemo(() => BRANDS.filter((b) => !b.hidden).slice(0, 12), []);

  const cityDealers = useMemo(() => {
    const brands = ['hyundai', 'tata', 'maruti-suzuki', 'mahindra', 'kia', 'honda'];
    return brands.flatMap((b) => getRoster(b, b === 'maruti-suzuki' ? 'NEXA' : '', city).slice(0, 1)).slice(0, 6);
  }, [city]);

  const hrs = getOpenState();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (budget) params.set('budget', budget);
    navigate(`/new-cars${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const activeBanner = HOME_BANNERS[slideIdx];
  const spotlightModel = getModel('voltra-x7');

  return (
    <div>
      {/* FULL-SCREEN AD BANNER */}
      <section className="relative bg-ink text-white overflow-hidden border-b border-line" aria-label="Featured advertisements">
        <div
          className="relative h-[420px] sm:h-[480px] lg:h-[520px] max-w-[1440px] mx-auto cursor-pointer"
          onClick={() =>
            openImageViewer(
              HOME_BANNERS.map((b) => ({ src: b.src, part: `${b.advertiser} — ${b.title}`, cat: 'Featured' })),
              slideIdx,
              activeBanner.title
            )
          }
        >
          <SmoothImage
            src={activeBanner.src}
            alt={activeBanner.alt}
            priority
            wrapperClassName="w-full h-full"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/30 pointer-events-none" />
          <span className="absolute top-5 right-5 px-3 py-1 rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-white/80">
            Sponsored · Click to view full image
          </span>

          <div
            className="absolute inset-x-0 bottom-20 sm:bottom-24 max-w-[1060px] mx-auto px-4 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand mb-2">
              <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
              {activeBanner.advertiser}
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white max-w-2xl leading-[1.08] tracking-tight">
              {activeBanner.title}
            </h2>
            <p className="text-sm sm:text-base text-white/75 mt-2.5 max-w-lg">{activeBanner.sub}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5">
              {activeBanner.price && (
                <div>
                  <span className="block text-[10px] uppercase tracking-widest text-white/50">Starting at</span>
                  <b className="text-xl sm:text-2xl font-extrabold text-white">{activeBanner.price}</b>
                </div>
              )}
              <Link
                to={activeBanner.href}
                className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm transition-colors"
              >
                {activeBanner.cta}
              </Link>
            </div>
          </div>

          {/* Carousel Controls */}
          <div
            className="absolute inset-x-0 bottom-5 max-w-[1060px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 overflow-x-auto">
              {HOME_BANNERS.map((b, i) => (
                <button
                  key={b.title}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`px-3.5 py-2 rounded-xl text-left transition cursor-pointer backdrop-blur-md border ${
                    i === slideIdx
                      ? 'bg-white/15 border-white/30 text-white'
                      : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-wider opacity-75">{b.advertiser}</span>
                  <span className="block text-xs font-semibold truncate max-w-[140px]">{b.title}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i - 1 + HOME_BANNERS.length) % HOME_BANNERS.length)}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-black/50 border border-white/15 hover:bg-white/15 flex items-center justify-center cursor-pointer backdrop-blur-md"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play carousel' : 'Pause carousel'}
                className="w-9 h-9 rounded-full bg-black/50 border border-white/15 hover:bg-white/15 flex items-center justify-center cursor-pointer backdrop-blur-md"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i + 1) % HOME_BANNERS.length)}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-black/50 border border-white/15 hover:bg-white/15 flex items-center justify-center cursor-pointer backdrop-blur-md"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HERO SEARCH + QUICK TOOLS */}
      <section className="bg-surface border-b border-line py-10 sm:py-14">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand mb-2">
              Only new cars · Manufacturers &amp; authorized dealers
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight leading-[1.12]">
              Find your next <span className="text-brand">new car</span>, the simple way.
            </h1>

            <form
              onSubmit={handleSearchSubmit}
              className="relative mt-6 flex flex-col sm:flex-row gap-2 bg-surface-2 p-2 rounded-2xl border border-line"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-5 h-5 text-muted absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggest(true);
                  }}
                  onFocus={() => setShowSuggest(true)}
                  onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                  placeholder="Search a brand or model, e.g. Creta, Nexon EV"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface text-sm text-text placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-brand/50"
                />
              </div>

              <CustomSelect
                value={budget}
                onChange={setBudget}
                ariaLabel="Budget"
                className="sm:w-44"
                buttonClassName="py-3 bg-surface border-line sm:border-0"
                options={[
                  { value: '', label: 'Any budget' },
                  { value: '0-8', label: 'Under ₹8 Lakh' },
                  { value: '8-15', label: '₹8 – 15 Lakh' },
                  { value: '15-25', label: '₹15 – 25 Lakh' },
                  { value: '25-999', label: 'Above ₹25 Lakh' },
                ]}
              />

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>

              {showSuggest && suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-2 z-30 bg-surface border border-line rounded-2xl shadow-lg overflow-hidden divide-y divide-line">
                  {suggestions.map((m) => (
                    <li key={m.id}>
                      <Link
                        to={`/model/${m.id}`}
                        className="flex items-center justify-between px-4 py-3 hover:bg-surface-2 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 rounded-lg overflow-hidden bg-surface-2 flex items-center justify-center">
                            <CarVisual model={m} imgClassName="w-full h-full object-cover" />
                          </div>
                          <div>
                            <b className="text-sm text-text block">{m.full}</b>
                            <span className="text-xs text-muted">{m.fuels.join(' · ')}</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-brand">{price(m.min)}+</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </form>

            {/* Body Type Chips */}
            <div className="flex flex-wrap gap-2 mt-4">
              {[
                ['suv', 'SUV'],
                ['hatchback', 'Hatchback'],
                ['sedan', 'Sedan'],
                ['muv', 'MUV'],
                ['ev', 'Electric'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setCarTab(k);
                    document.getElementById('cars')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                    carTab === k
                      ? 'border-brand bg-brand-soft text-brand'
                      : 'border-line bg-surface hover:border-brand/50 text-text'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Trust Tiles */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-line">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <b className="block text-base sm:text-lg font-extrabold text-text">40+</b>
                  <span className="text-xs text-muted">Brands</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Car className="w-5 h-5" />
                </span>
                <div>
                  <b className="block text-base sm:text-lg font-extrabold text-text">350+</b>
                  <span className="text-xs text-muted">New models</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-surface-2 text-text flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </span>
                <div>
                  <b className="block text-base sm:text-lg font-extrabold text-text">2,100+</b>
                  <span className="text-xs text-muted">Authorized dealers</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tools */}
          <nav className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3" aria-label="Quick tools">
            {[
              { to: '/compare', icon: GitCompare, title: 'Compare cars', sub: 'Specs side by side' },
              { to: '/emi', icon: Calculator, title: 'EMI calculator', sub: 'Plan your monthly cost' },
              { to: '/offers', icon: Tag, title: 'Dealer offers', sub: 'Verified discounts' },
              { to: '/new-launches', icon: Sparkles, title: 'New launches', sub: 'Just arrived in India' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-line bg-surface-2/40 hover:bg-surface hover:border-brand/60 transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-surface border border-line flex items-center justify-center text-brand group-hover:bg-brand group-hover:text-white transition-colors">
                    <item.icon className="w-5 h-5" />
                  </span>
                  <div>
                    <b className="block text-sm font-bold text-text">{item.title}</b>
                    <small className="text-xs text-muted">{item.sub}</small>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted group-hover:text-brand transition-colors" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* POPULAR NEW CARS */}
      <section className="max-w-[1060px] mx-auto px-4 sm:px-6 py-12" id="cars">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
              <Star className="w-3.5 h-3.5 fill-brand" /> Most viewed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Popular new cars</h2>
            <p className="text-sm text-muted mt-0.5">On-road &amp; ex-showroom prices in {city}.</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {TABS.map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={carTab === k}
                onClick={() => setCarTab(k)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  carTab === k
                    ? 'bg-text text-surface'
                    : 'bg-surface border border-line text-muted hover:border-brand/50 hover:text-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {tabLoading ? (
          <div className="bg-surface border border-line rounded-3xl p-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-brand animate-spin" />
            <span className="text-xs font-semibold text-muted">Loading matching cars...</span>
          </div>
        ) : filteredCars.length > 0 ? (
          <>
            <div className="space-y-6">
              {filteredCars.slice(0, visibleCount).map((m) => (
                <ShowcaseCarCard key={m.id} model={m} />
              ))}
            </div>
            <InfiniteLoader
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              sentinelRef={sentinelRef}
              shownCount={Math.min(visibleCount, filteredCars.length)}
              totalCount={filteredCars.length}
            />
          </>
        ) : (
          <div className="bg-surface border border-line rounded-2xl p-10 text-center">
            <p className="text-muted mb-3">No cars match your filters.</p>
            <button
              type="button"
              onClick={() => {
                setCarTab('all');
                setQuery('');
                setBudget('');
              }}
              className="px-4 py-2 rounded-xl border border-line text-sm font-semibold hover:border-brand cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/new-cars"
            className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
          >
            Browse all new cars →
          </Link>
        </div>
      </section>

      {/* BRAND SPOTLIGHT AD */}
      {spotlightModel && (
        <section className="max-w-[1060px] mx-auto px-4 sm:px-6 mb-12">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0a0c10] via-[#0e2622] to-[#080b0e] border border-emerald-500/20 text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <span className="absolute top-4 left-6 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-widest">
              Sponsored · Brand Spotlight
            </span>
            <div className="mt-6 md:mt-2 max-w-lg">
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                The all-electric <span className="text-emerald-300">Voltra X7</span>
              </h3>
              <p className="text-sm sm:text-base text-white/80 mt-2">
                Up to 520 km range · 0–100 in 6.2 s · Fast charge 10–80% in 28 min
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/model/voltra-x7"
                  className="px-5 py-2.5 rounded-xl bg-white text-ink font-bold text-sm hover:bg-white/90 transition-colors"
                >
                  Explore features →
                </Link>
                <Link
                  to="/emi?m=voltra-x7"
                  className="px-5 py-2.5 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
                >
                  Calculate EMI
                </Link>
              </div>
            </div>
            <div
              className="w-full max-w-[300px] flex justify-center cursor-pointer"
              onClick={() => openImageViewer(getModelGallery(spotlightModel), 0, spotlightModel.full)}
            >
              <CarVisual model={spotlightModel} useCutout imgClassName="w-full h-48 object-contain" />
            </div>
          </div>
        </section>
      )}

      {/* SHOP BY BUDGET */}
      <section className="bg-surface border-y border-line py-12">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
            <Wallet className="w-3.5 h-3.5" /> Your budget
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Shop by budget</h2>
          <p className="text-sm text-muted mt-0.5 mb-6">Pick a price range to see every new car that fits it.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BUDGET_BUCKETS.map((b) => (
              <Link
                key={b.range}
                to={`/new-cars?budget=${b.range}`}
                className="p-5 rounded-2xl border border-line bg-surface-2/40 hover:bg-surface hover:border-brand/60 transition-colors group"
              >
                <div className="text-lg font-extrabold text-text group-hover:text-brand transition-colors">
                  {b.label}
                </div>
                <div className="text-xs text-muted mt-1">{b.sub}</div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand">
                  {b.count} models <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* UPCOMING & JUST LAUNCHED */}
      <section className="max-w-[1060px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
              <Calendar className="w-3.5 h-3.5" /> Coming soon
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Upcoming &amp; just launched</h2>
            <p className="text-sm text-muted mt-0.5">Latest launches and upcoming models in India.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5 bg-surface border border-line p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setUpTab('launched')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  upTab === 'launched' ? 'bg-text text-surface' : 'text-muted hover:text-text'
                }`}
              >
                Just launched
              </button>
              <button
                type="button"
                onClick={() => setUpTab('upcoming')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  upTab === 'upcoming' ? 'bg-text text-surface' : 'text-muted hover:text-text'
                }`}
              >
                Upcoming
              </button>
            </div>
            <Link
              to={upTab === 'launched' ? '/new-launches' : '/upcoming'}
              className="text-sm font-semibold text-brand hover:underline whitespace-nowrap"
            >
              View all →
            </Link>
          </div>
        </div>

        {upLoading ? (
          <div className="bg-surface border border-line rounded-2xl p-10 flex items-center justify-center gap-2.5">
            <Loader2 className="w-5 h-5 text-brand animate-spin" />
            <span className="text-xs font-semibold text-muted">Loading cars...</span>
          </div>
        ) : upTab === 'launched' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {launchedModels.map((m) => (
              <Link
                key={m.id}
                to={`/model/${m.id}`}
                className="bg-surface border border-line hover:border-brand/60 rounded-2xl overflow-hidden transition-colors"
              >
                <div className="h-36 bg-surface-2 relative overflow-hidden flex items-center justify-center">
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                    Just launched
                  </span>
                  <CarVisual model={m} imgClassName="w-full h-full object-cover" />
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] font-semibold text-muted uppercase">{m.brandName}</div>
                  <h3 className="text-sm font-bold text-text mt-0.5">{m.name}</h3>
                  <div className="text-sm font-extrabold text-brand mt-1">
                    ₹ {lakh(onRoadPrice(m.min, m.isEV))} L+
                  </div>
                  <div className="text-[10px] text-muted">On-road in {city}</div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {UPCOMING.slice(0, 5).map((u) => (
              <Link
                key={u.name}
                to="/upcoming"
                className="bg-surface border border-line hover:border-brand/60 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
              >
                <div className="h-36 bg-surface-2 relative overflow-hidden flex items-center justify-center">
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-ink/80 text-white text-[10px] font-bold">
                    {u.date}
                  </span>
                  <CarVisual
                    upcomingName={u.name}
                    model={{ shape: u.shape, color: u.color, full: u.name }}
                    imgClassName="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] font-semibold text-muted uppercase">
                    {BRANDS.find((b) => b.slug === u.b)?.name}
                  </div>
                  <h3 className="text-sm font-bold text-text mt-0.5">{u.name}</h3>
                  <div className="text-sm font-extrabold text-text mt-1">{u.price}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* POPULAR BRANDS */}
      <section className="bg-surface border-y border-line py-12">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Popular car brands</h2>
              <p className="text-sm text-muted mt-0.5">Browse new cars, prices and authorized dealers by brand.</p>
            </div>
            <Link to="/brands" className="text-sm font-semibold text-brand hover:underline whitespace-nowrap">
              All {BRANDS.length - 1} brands →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {popularBrands.map((b) => (
              <Link
                key={b.slug}
                to={`/brand/${b.slug}`}
                className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-line bg-surface-2/30 hover:bg-surface hover:border-brand/60 transition-colors text-center"
              >
                <BrandLogo brand={b} size={56} />
                <span className="text-xs font-bold text-text">{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AUTHORIZED DEALERS IN CITY (No Get best price button, no Change city button, real showroom photo + rich details) */}
      <section className="max-w-[1060px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">
              Authorized dealers in <span className="text-brand">{city}</span>
            </h2>
            <p className="text-sm text-muted mt-0.5">Verified showrooms near you with distance, hours &amp; services.</p>
          </div>
          <Link to="/dealers" className="text-sm font-semibold text-brand hover:underline whitespace-nowrap">
            All dealers →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cityDealers.map((d) => {
            const photos = getDealerPhotos(d);
            const photo = photos[0];
            return (
              <article
                key={d.id}
                className="bg-surface border border-line hover:border-brand/60 rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-colors"
              >
                {photo && (
                  <div
                    onClick={() =>
                      openImageViewer(
                        photos.map((p) => ({ src: p.src, part: `${d.name} — ${p.place}`, cat: 'Showroom' })),
                        0,
                        d.name
                      )
                    }
                    className="sm:w-44 h-44 sm:h-auto shrink-0 bg-surface-2 cursor-pointer overflow-hidden"
                  >
                    <SmoothImage
                      src={photo.src}
                      alt={`${d.name} showroom`}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <BrandLogo brand={d.brand} size={34} />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-text truncate">
                            <Link to={d.url} className="hover:text-brand">
                              {d.name}
                            </Link>
                          </h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                            <CheckCircle2 className="w-3 h-3" /> Authorized {d.brand.name} {d.channel}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-brand-soft text-brand text-[10px] font-bold shrink-0">
                        {d.distanceKm} km away
                      </span>
                    </div>

                    <p className="text-xs text-muted line-clamp-2 mt-1.5">{d.description}</p>

                    <div className="mt-2.5 space-y-1 text-[11px] text-muted">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                        <span>{d.area}, {d.city}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{d.phone}</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${hrs.open ? 'text-accent font-medium' : 'text-muted'}`}>
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{hrs.text}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                    <div className="flex flex-wrap gap-1">
                      {d.services.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-surface-2 text-[10px] font-semibold text-text">
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={d.maps}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-text"
                      >
                        <Navigation className="w-3 h-3" /> Map
                      </a>
                      <Link to={d.url} className="text-xs font-bold text-brand hover:underline">
                        Showroom →
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* OFFERS & NEWS */}
      <section className="bg-surface border-t border-line py-12">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6 space-y-10">
          {/* Latest Dealer Offers (Rich cards with car photo, car details, offer breakdown) */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-text">Latest dealer offers</h2>
                <p className="text-xs text-muted mt-0.5">Verified discounts, exchange bonuses and festive deals.</p>
              </div>
              <Link to="/offers" className="text-xs font-semibold text-brand hover:underline">
                All offers →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {OFFERS.slice(0, 4).map(([mid, dealer, area, validTill, items]) => {
                const m = getModel(mid);
                if (!m) return null;
                const total = items.reduce((s, [, , a]) => s + a, 0);
                return (
                  <article
                    key={mid}
                    className="p-4 rounded-2xl border border-line hover:border-brand/60 bg-surface-2/30 flex flex-col sm:flex-row gap-4 transition-colors"
                  >
                    <Link
                      to={`/model/${m.id}`}
                      className="sm:w-36 h-28 rounded-xl bg-surface border border-line flex items-center justify-center p-2 shrink-0 overflow-hidden"
                    >
                      <CarVisual model={m} useCutout imgClassName="max-h-24 w-auto object-contain" />
                    </Link>
                    <div className="flex-1 flex flex-col justify-between gap-2 min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link to={`/model/${m.id}`} className="text-sm font-extrabold text-text hover:text-brand">
                              {m.full}
                            </Link>
                            <div className="text-[11px] text-muted">
                              {m.fuels.join(' / ')} · {m.effText} · {priceRange(m)}
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-soft text-accent text-xs font-extrabold shrink-0">
                            <Gift className="w-3 h-3" /> {inr(total)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {items.map(([type, label, amt]) => (
                            <span
                              key={`${type}-${label}`}
                              className="px-2 py-0.5 rounded-md bg-surface border border-line text-[10px] font-medium text-text"
                            >
                              {label}: <b className="text-accent">{inr(amt)}</b>
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted pt-1.5 border-t border-line">
                        <span>
                          {dealer} · {area} (till{' '}
                          {new Date(validTill + 'T00:00:00').toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                          )
                        </span>
                        <Link to={`/offers`} className="font-bold text-brand hover:underline shrink-0">
                          View offer →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Auto News & Reviews */}
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-text mb-4">Auto news &amp; reviews</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {NEWS.map((n) => {
                const m = getModel(n.modelId);
                return (
                  <Link
                    key={n.title}
                    to={n.to}
                    className="rounded-2xl border border-line hover:border-brand/60 bg-surface-2/30 overflow-hidden transition-colors flex flex-col"
                  >
                    <div className="h-32 bg-surface-2 relative overflow-hidden flex items-center justify-center">
                      <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-surface/95 border border-line text-[10px] font-bold text-text">
                        {n.cat}
                      </span>
                      <CarVisual model={m} imgClassName="w-full h-full object-cover" />
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <h3 className="text-sm font-bold text-text leading-snug">{n.title}</h3>
                      <span className="text-[11px] text-muted mt-2">{n.time}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
