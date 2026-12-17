import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ShieldCheck, Car, Store, GitCompare, Calculator, Tag, Sparkles,
  Star, Wallet, Calendar, ChevronLeft, ChevronRight, Pause, Play, ArrowRight,
  MapPin, CheckCircle2, Clock
} from 'lucide-react';
import { BRANDS, MODELS, UPCOMING, OFFERS, getModel } from '../data/cars';
import { HOME_BANNERS } from '../data/media';
import { getRoster, getOpenState } from '../data/dealers';
import { useApp } from '../context/AppContext';
import { ModelCard } from '../components/ModelCard';
import CarVisual from '../components/CarVisual';
import SmoothImage from '../components/SmoothImage';
import BrandLogo from '../components/BrandLogo';
import { price, inr } from '../utils/format';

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
  const { city, openLead, setCityModalOpen, openImageViewer } = useApp();
  const navigate = useNavigate();

  // Banner carousel state
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || HOME_BANNERS.length <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % HOME_BANNERS.length), 6000);
    return () => clearInterval(t);
  }, [paused]);

  // Search state
  const [query, setQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);

  // Popular cars tabs
  const [carTab, setCarTab] = useState('all');
  const [limit, setLimit] = useState(8);
  const [upTab, setUpTab] = useState('launched');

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

  return (
    <div>
      {/* FULL-SCREEN AD BANNER */}
      <section className="relative bg-ink text-white overflow-hidden border-b border-line" aria-label="Featured advertisements">
        <div
          className="relative h-[440px] sm:h-[500px] lg:h-[560px] max-w-[1440px] mx-auto cursor-pointer group"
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
            className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/65 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/30 pointer-events-none" />
          <span className="absolute top-5 right-5 px-3 py-1 rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-white/80">
            Sponsored · Click to view full image
          </span>

          <div
            className="absolute inset-x-0 bottom-20 sm:bottom-24 max-w-[1240px] mx-auto px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand mb-2.5">
              <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
              {activeBanner.advertiser}
            </p>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white max-w-2xl leading-[1.08] tracking-tight">
              {activeBanner.title}
            </h2>
            <p className="text-sm sm:text-base text-white/75 mt-3 max-w-lg">{activeBanner.sub}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5">
              {activeBanner.price && (
                <div>
                  <span className="block text-[10px] uppercase tracking-widest text-white/50">Starting at</span>
                  <b className="text-xl sm:text-2xl font-extrabold text-white">{activeBanner.price}</b>
                </div>
              )}
              <Link
                to={activeBanner.href}
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm transition shadow-[0_0_24px_rgba(128,0,32,0.5)]"
              >
                {activeBanner.cta}
              </Link>
            </div>
          </div>

          {/* Carousel Controls */}
          <div
            className="absolute inset-x-0 bottom-5 max-w-[1240px] mx-auto px-4 flex items-center justify-between gap-4"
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
                      : 'bg-black/40 border-white/10 text-white/55 hover:text-white'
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
      <section className="bg-bg border-b border-line py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand mb-2.5">
              Only new cars · Manufacturers &amp; authorised dealers
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight leading-[1.12]">
              Find your next <span className="text-brand">new car</span>, the simple way.
            </h1>

            <form onSubmit={handleSearchSubmit} className="relative mt-7 flex flex-col sm:flex-row gap-2 bg-surface p-2 rounded-2xl border border-line shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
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
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface-2 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-brand/50"
                />
              </div>

              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                aria-label="Budget"
                className="px-3.5 py-3 rounded-xl bg-surface-2 border border-line sm:border-0 text-sm font-medium text-text focus:outline-none cursor-pointer"
              >
                <option value="">Any budget</option>
                <option value="0-8">Under ₹8 Lakh</option>
                <option value="8-15">₹8 – 15 Lakh</option>
                <option value="15-25">₹15 – 25 Lakh</option>
                <option value="25-999">Above ₹25 Lakh</option>
              </select>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>

              {showSuggest && suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-2 z-30 bg-surface border border-line rounded-2xl shadow-xl overflow-hidden divide-y divide-line">
                  {suggestions.map((m) => (
                    <li key={m.id}>
                      <Link
                        to={`/model/${m.id}`}
                        className="flex items-center justify-between px-4 py-3 hover:bg-surface-2 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 rounded-lg overflow-hidden bg-surface-2 flex items-center justify-center">
                            <CarVisual model={m} imgClassName="w-full h-full object-cover" fallbackClassName="w-10 h-auto" />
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
                    setLimit(8);
                    document.getElementById('cars')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                    carTab === k
                      ? 'border-brand bg-brand-soft text-brand'
                      : 'border-line bg-surface hover:border-text/30 text-text'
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
                  <span className="text-xs text-muted">Authorised dealers</span>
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
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-line bg-surface-2/40 hover:bg-surface hover:border-brand/40 hover:shadow-sm transition group"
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
                <ArrowRight className="w-4 h-4 text-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* POPULAR NEW CARS */}
      <section className="max-w-[1240px] mx-auto px-4 py-12" id="cars">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
              <Star className="w-3.5 h-3.5 fill-brand" /> Most viewed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Popular new cars</h2>
            <p className="text-sm text-muted mt-0.5">Ex-showroom prices in {city}.</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {TABS.map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={carTab === k}
                onClick={() => {
                  setCarTab(k);
                  setLimit(8);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  carTab === k
                    ? 'bg-text text-surface'
                    : 'bg-surface border border-line text-muted hover:text-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredCars.slice(0, limit).map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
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
              className="px-4 py-2 rounded-xl border border-line text-sm font-semibold hover:bg-surface-2 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {filteredCars.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + 8)}
              className="px-5 py-2.5 rounded-xl border border-line bg-surface hover:border-text text-sm font-semibold text-text transition cursor-pointer"
            >
              Show more cars
            </button>
          )}
          <Link
            to="/new-cars"
            className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition"
          >
            Browse all new cars →
          </Link>
        </div>
      </section>

      {/* BRAND SPOTLIGHT AD */}
      <section className="max-w-[1240px] mx-auto px-4 mb-12">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0a0c10] via-[#0e2622] to-[#080b0e] border border-emerald-500/20 text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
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
              <button
                type="button"
                onClick={() => openLead('Voltra X7')}
                className="px-5 py-2.5 rounded-xl bg-white text-ink font-bold text-sm hover:bg-white/90 transition cursor-pointer"
              >
                Book a test drive
              </button>
              <Link
                to="/model/voltra-x7"
                className="px-5 py-2.5 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition"
              >
                Explore features →
              </Link>
            </div>
          </div>
          <div className="w-full max-w-[320px] flex justify-center">
            <CarVisual
              model={getModel('voltra-x7')}
              useCutout
              imgClassName="w-full h-48 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
            />
          </div>
        </div>
      </section>

      {/* SHOP BY BUDGET */}
      <section className="bg-surface border-y border-line py-12">
        <div className="max-w-[1240px] mx-auto px-4">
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
                className="p-5 rounded-2xl border border-line bg-surface-2/40 hover:bg-surface hover:border-brand/50 hover:shadow-md transition group"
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
      <section className="max-w-[1240px] mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
              <Calendar className="w-3.5 h-3.5" /> Coming soon
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Upcoming &amp; just launched</h2>
            <p className="text-sm text-muted mt-0.5">Get an alert as soon as bookings open.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5 bg-surface border border-line p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setUpTab('launched')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  upTab === 'launched' ? 'bg-text text-surface' : 'text-muted hover:text-text'
                }`}
              >
                Just launched
              </button>
              <button
                type="button"
                onClick={() => setUpTab('upcoming')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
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

        {upTab === 'launched' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {launchedModels.map((m) => (
              <Link
                key={m.id}
                to={`/model/${m.id}`}
                className="bg-surface border border-line rounded-2xl overflow-hidden hover:shadow-md transition group"
              >
                <div className="h-36 bg-surface-2 relative overflow-hidden flex items-center justify-center">
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                    Just launched
                  </span>
                  <CarVisual model={m} imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] font-semibold text-muted uppercase">{m.brandName}</div>
                  <h3 className="text-sm font-bold text-text mt-0.5">{m.name}</h3>
                  <div className="text-sm font-extrabold text-brand mt-1">{price(m.min)}+</div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {UPCOMING.slice(0, 5).map((u) => (
              <div
                key={u.name}
                className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between"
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
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-muted uppercase">
                      {BRANDS.find((b) => b.slug === u.b)?.name}
                    </div>
                    <h3 className="text-sm font-bold text-text mt-0.5">{u.name}</h3>
                    <div className="text-sm font-extrabold text-text mt-1">{u.price}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLead(`${u.name} launch alert`, `Get notified when bookings open in ${city}.`)}
                    className="w-full py-1.5 rounded-lg border border-line hover:border-brand text-xs font-semibold text-brand transition cursor-pointer"
                  >
                    Alert me
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* POPULAR BRANDS */}
      <section className="bg-surface border-y border-line py-12">
        <div className="max-w-[1240px] mx-auto px-4">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text">Popular car brands</h2>
              <p className="text-sm text-muted mt-0.5">Browse new cars, prices and authorised dealers by brand.</p>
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
                className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-line bg-surface-2/30 hover:bg-surface hover:border-brand/40 hover:shadow-sm transition text-center"
              >
                <BrandLogo brand={b} size={52} />
                <span className="text-xs font-bold text-text">{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED DEALERS IN CITY */}
      <section className="max-w-[1240px] mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text">
              Authorised dealers in <span className="text-brand">{city}</span>
            </h2>
            <p className="text-sm text-muted mt-0.5">Verified showrooms for test drives, quotes and delivery.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold hover:border-text/30 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-brand" /> Change city
            </button>
            <Link to="/dealers" className="text-sm font-semibold text-brand hover:underline">
              All dealers →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cityDealers.map((d) => (
            <article key={d.id} className="bg-surface border border-line rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandLogo brand={d.brand} size={38} />
                <div>
                  <h3 className="text-sm font-bold text-text">
                    <Link to={d.url} className="hover:text-brand transition-colors">
                      {d.name}
                    </Link>
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                    <CheckCircle2 className="w-3 h-3" /> Authorised {d.brand.name} {d.channel}
                  </span>
                </div>
              </div>
              <div className="space-y-1 text-xs text-muted">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{d.area}, {d.city}</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hrs.open ? 'text-accent' : 'text-muted'}`}>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{hrs.text}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openLead(`${d.name} (${d.city})`)}
                  className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition cursor-pointer"
                >
                  Get best price
                </button>
                <Link
                  to={d.url}
                  className="px-3 py-2 rounded-xl border border-line hover:bg-surface-2 text-xs font-semibold text-text transition"
                >
                  Showroom
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* OFFERS & NEWS */}
      <section className="bg-surface border-t border-line py-12">
        <div className="max-w-[1240px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-text">Latest dealer offers</h2>
              <Link to="/offers" className="text-xs font-semibold text-brand hover:underline">
                All offers →
              </Link>
            </div>
            <div className="space-y-3">
              {OFFERS.slice(0, 4).map(([mid, dealer, area, , items]) => {
                const m = getModel(mid);
                if (!m) return null;
                const total = items.reduce((s, [, , a]) => s + a, 0);
                return (
                  <div key={mid} className="p-3.5 rounded-2xl border border-line bg-surface-2/40 flex items-center justify-between gap-3">
                    <div>
                      <Link to={`/model/${m.id}`} className="text-sm font-bold text-text hover:text-brand">
                        {m.full}
                      </Link>
                      <div className="text-xs text-muted">{dealer} · {area}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-accent">Save {inr(total)}</div>
                      <button
                        type="button"
                        onClick={() => openLead(`${m.full} offer at ${dealer}`)}
                        className="text-[11px] font-semibold text-brand hover:underline cursor-pointer"
                      >
                        Claim →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-xl font-extrabold text-text mb-4">Auto news &amp; reviews</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {NEWS.map((n) => {
                const m = getModel(n.modelId);
                return (
                  <Link
                    key={n.title}
                    to={n.to}
                    className="rounded-2xl border border-line bg-surface-2/30 overflow-hidden hover:shadow-md transition group flex flex-col"
                  >
                    <div className="h-32 bg-surface-2 relative overflow-hidden flex items-center justify-center">
                      <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-surface/90 text-[10px] font-bold text-text">
                        {n.cat}
                      </span>
                      <CarVisual model={m} imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <h3 className="text-sm font-bold text-text group-hover:text-brand transition-colors leading-snug">
                        {n.title}
                      </h3>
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
