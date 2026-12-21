import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ChevronLeft, ChevronRight, Pause, Play, Loader2 } from 'lucide-react';
import { MODELS, getModel } from '../data/cars';
import { LAUNCH_SLIDES, getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { useInfiniteList, InfiniteLoader } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import CarVisual from '../components/CarVisual';
import ShowcaseCarCard from '../components/ShowcaseCarCard';

const TAGLINE = {
  dzire: 'The all-new Dzire. Safer, smarter, still frugal.',
  xuv3xo: 'Mahindra’s compact SUV, reworked inside and out.',
  victoris: 'Maruti’s new mid-size SUV with petrol, CNG and strong-hybrid power.',
  be6: 'Mahindra’s sporty, born-electric SUV.',
  'e-vitara': 'Maruti Suzuki’s first electric SUV.',
};

const PAINT = {
  be6: '#e0532c',
  'e-vitara': '#8c8f76',
  xuv3xo: '#8fa9c2',
  dzire: '#56657d',
  victoris: '#0f766e',
};

const half = (x) => {
  const s = String(x);
  return s.endsWith('.0') ? s.slice(0, -2) : s;
};
const expectedPrice = (m) =>
  `₹ ${half((Math.floor(m.min * 2) / 2).toFixed(1))} – ${half((Math.ceil(m.max * 2) / 2).toFixed(1))} Lakh`;

export default function NewLaunchesPage() {
  const { openImageViewer } = useApp();
  const [tab, setTab] = useState('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const isFiltering = useFilterLoading(tab, 300);

  const launched = useMemo(() => {
    const ids = [...new Set([...MODELS.filter((m) => m.tag === 'New').map((m) => m.id), 'dzire'])];
    return ids.map(getModel).filter(Boolean).sort((a, b) => b.reviews - a.reviews);
  }, []);

  const slides = useMemo(() => {
    const list = LAUNCH_SLIDES.map((s) => ({ ...s, m: getModel(s.car) })).filter((s) => s.m);
    return list.length ? list : launched.map((m) => ({ car: m.id, type: 'studio', m }));
  }, [launched]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const filtered = useMemo(() => {
    if (tab === 'all') return launched;
    if (tab === 'ev') return launched.filter((m) => m.isEV);
    return launched.filter((m) => m.body === tab);
  }, [launched, tab]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef } = useInfiniteList(filtered.length, {
    pageSize: 10,
    resetKey: tab,
  });

  const active = slides[slideIdx]?.m || launched[0];

  return (
    <div>
      {/* Studio Hero Carousel */}
      {active && (
        <section
          className="relative bg-ink text-white overflow-hidden"
          style={{
            background: `radial-gradient(circle at 72% 45%, color-mix(in srgb, ${
              PAINT[active.id] || active.color
            } 38%, #0a0d12), #07090d 72%)`,
          }}
        >
          <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-12 sm:py-16 min-h-[460px] flex flex-col justify-between">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" /> Just launched · {active.brandName}
                </p>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">{active.name}</h1>
                <p className="text-base text-white/80">{TAGLINE[active.id] || `The new ${active.full}.`}</p>

                <dl className="grid grid-cols-3 gap-4 pt-2 border-t border-white/10">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">Expected price*</dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">{expectedPrice(active)}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">
                      {active.isEV ? 'Range' : 'Mileage'}
                    </dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">{active.effText}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">Safety</dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">
                      {active.ncap ? `${active.ncap}★ NCAP` : 'Not rated'}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to={`/model/${active.id}`}
                    className="px-5 py-2.5 rounded-xl bg-white text-ink font-bold text-sm hover:bg-white/90 transition-colors"
                  >
                    View details
                  </Link>
                  <Link
                    to={`/emi?m=${active.id}`}
                    className="px-5 py-2.5 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
                  >
                    Calculate EMI
                  </Link>
                </div>
              </div>

              <div
                onClick={() => openImageViewer(getModelGallery(active), 0, active.full)}
                className="lg:col-span-6 flex items-center justify-center h-64 sm:h-80 cursor-pointer"
              >
                <CarVisual
                  model={active}
                  useCutout
                  priority
                  imgClassName="max-h-full w-auto object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.m.id}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    className={`px-3 py-1.5 rounded-lg text-left text-xs transition cursor-pointer ${
                      i === slideIdx ? 'bg-white/20 text-white font-semibold' : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    <span className="block text-[10px] opacity-70">{s.m.brandName}</span>
                    <span>{s.m.name}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Launch List */}
      <section className="max-w-[1060px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-text">Recently launched in India</h2>
            <p className="text-sm text-muted mt-0.5">
              *Indicative expected &amp; on-road ranges shown; explore each model for full variant breakup.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', 'All'],
              ['suv', 'SUV'],
              ['sedan', 'Sedan'],
              ['ev', 'Electric'],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  tab === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {isFiltering ? (
          <div className="bg-surface border border-line rounded-3xl p-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-brand animate-spin" />
            <span className="text-xs font-semibold text-muted">Loading launches...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.slice(0, visibleCount).map((m) => (
              <ShowcaseCarCard
                key={m.id}
                model={m}
                badgeText="Just launched"
                priceText={expectedPrice(m)}
                subtitle={TAGLINE[m.id] || `The new ${m.full}.`}
              />
            ))}
          </div>
        )}

        <InfiniteLoader
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          sentinelRef={sentinelRef}
          shownCount={Math.min(visibleCount, filtered.length)}
          totalCount={filtered.length}
        />
      </section>
    </div>
  );
}
