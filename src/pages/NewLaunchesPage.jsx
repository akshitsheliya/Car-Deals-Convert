import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Loader2,
  Maximize2,
  ArrowRight,
} from 'lucide-react';
import { MODELS, getModel } from '../data/cars';
import { ROLLS_SLIDES } from '../data/media';
import { useApp } from '../context/AppContext';
import { useInfiniteList, InfiniteLoader } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import ShowcaseCarCard from '../components/ShowcaseCarCard';

const BATCH_SIZE = 4;

const TAGLINE = {
  dzire: 'The all-new Dzire. Safer, smarter, still frugal.',
  xuv3xo: 'Mahindra’s compact SUV, reworked inside and out.',
  victoris: 'Maruti’s new mid-size SUV with petrol, CNG and strong-hybrid power.',
  be6: 'Mahindra’s sporty, born-electric SUV.',
  'e-vitara': 'Maruti Suzuki’s first electric SUV.',
};

const half = (x) => {
  const s = String(x);
  return s.endsWith('.0') ? s.slice(0, -2) : s;
};
const expectedPrice = (m) =>
  `₹ ${half((Math.floor(m.min * 2) / 2).toFixed(1))} – ${half((Math.ceil(m.max * 2) / 2).toFixed(1))} Lakh`;

const ROLLS_BATCHES = (() => {
  const batches = [];
  for (let i = 0; i < ROLLS_SLIDES.length; i += BATCH_SIZE) {
    const chunk = ROLLS_SLIDES.slice(i, i + BATCH_SIZE);
    if (chunk.length < BATCH_SIZE && ROLLS_SLIDES.length >= BATCH_SIZE) {
      batches.push(ROLLS_SLIDES.slice(ROLLS_SLIDES.length - BATCH_SIZE));
    } else {
      batches.push(chunk);
    }
  }
  return batches;
})();

export default function NewLaunchesPage() {
  const { openImageViewer } = useApp();
  const [tab, setTab] = useState('all');
  const [pos, setPos] = useState({ batchIdx: 0, slideIdx: 0 });
  const [paused, setPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isFiltering = useFilterLoading(tab, 300);

  const launched = useMemo(() => {
    const ids = [...new Set([...MODELS.filter((m) => m.tag === 'New').map((m) => m.id), 'dzire'])];
    return ids.map(getModel).filter(Boolean).sort((a, b) => b.reviews - a.reviews);
  }, []);

  const currentBatch = ROLLS_BATCHES[pos.batchIdx] || ROLLS_BATCHES[0];
  const slideIdx = Math.min(pos.slideIdx, currentBatch.length - 1);
  const activeSlide = currentBatch[slideIdx] || ROLLS_SLIDES[0];

  useEffect(() => {
    if (paused || isHovered || ROLLS_BATCHES.length === 0) return;
    const timer = setInterval(() => {
      setPos((prev) => {
        const batch = ROLLS_BATCHES[prev.batchIdx];
        if (prev.slideIdx < batch.length - 1) {
          return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
        }
        return { batchIdx: (prev.batchIdx + 1) % ROLLS_BATCHES.length, slideIdx: 0 };
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, isHovered]);

  const filtered = useMemo(() => {
    if (tab === 'all') return launched;
    if (tab === 'ev') return launched.filter((m) => m.isEV);
    return launched.filter((m) => m.body === tab);
  }, [launched, tab]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef } = useInfiniteList(filtered.length, {
    pageSize: 10,
    resetKey: tab,
  });

  const handlePrev = (e) => {
    e.stopPropagation();
    setPos((prev) => {
      if (prev.slideIdx > 0) {
        return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx - 1 };
      }
      const prevBatch = (prev.batchIdx - 1 + ROLLS_BATCHES.length) % ROLLS_BATCHES.length;
      return { batchIdx: prevBatch, slideIdx: ROLLS_BATCHES[prevBatch].length - 1 };
    });
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setPos((prev) => {
      const batch = ROLLS_BATCHES[prev.batchIdx];
      if (prev.slideIdx < batch.length - 1) {
        return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
      }
      return { batchIdx: (prev.batchIdx + 1) % ROLLS_BATCHES.length, slideIdx: 0 };
    });
  };

  const handleOpenGallery = () => {
    const globalIdx = ROLLS_SLIDES.findIndex((s) => s.id === activeSlide.id);
    openImageViewer(
      ROLLS_SLIDES.map((s) => ({
        src: s.image,
        part: `${s.name} — ${s.shortLabel}`,
        cat: 'Bespoke Showcase',
        credit: s.brand,
      })),
      globalIdx >= 0 ? globalIdx : 0,
      activeSlide.name
    );
  };

  const scrollToLaunchList = () => {
    const el = document.getElementById('launched-cars');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Full-Width Bespoke Rolls-Royce Banner (batches of 4 replacing cleanly, zero cropping) */}
      <section
        className="relative bg-zinc-950 text-white overflow-hidden border-b border-line"
        aria-label="Rolls-Royce Bespoke New Launches Showcase"
      >
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleOpenGallery}
          className="relative h-[460px] sm:h-[520px] lg:h-[580px] w-full overflow-hidden bg-zinc-950 cursor-pointer group"
        >
          {/* Full-Bleed Crossfading Car Images (zero left/right side space) */}
          {currentBatch.map((slide, i) => {
            const isCurrent = i === slideIdx;
            return (
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.name}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                  isCurrent ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
                }`}
              />
            );
          })}

          {/* Multi-stop Cinematic Vignette */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent pointer-events-none z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25 pointer-events-none z-10" />

          {/* Top-right Gallery Hint */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenGallery();
            }}
            className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white text-xs font-semibold hover:bg-black/70 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Full Gallery ({ROLLS_SLIDES.length})
          </button>

          {/* Left-Aligned Luxury Content (full-width edge padding) */}
          <div
            className="relative z-20 h-full w-full px-5 sm:px-8 flex flex-col justify-end pb-24 sm:pb-28"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-2xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-full inline-flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {activeSlide.badge}
                </span>
                <span className="bg-black/45 backdrop-blur-md border border-white/15 text-zinc-200 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full">
                  Frame {activeSlide.id.replace('rolls-', '')} / {ROLLS_SLIDES.length}
                </span>
              </div>

              <p className="text-zinc-300 font-mono tracking-widest text-[11px] uppercase mb-1.5">
                {activeSlide.brand}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.08] drop-shadow-md">
                {activeSlide.name}
              </h1>

              <p className="text-zinc-300 text-xs sm:text-sm lg:text-base font-normal max-w-xl mt-2.5">
                {activeSlide.tagline}
              </p>

              {/* Price Callout */}
              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-[11px] uppercase tracking-widest text-zinc-400">Ex-Showroom</span>
                <span className="text-2xl lg:text-3xl font-extrabold text-white">{activeSlide.price}</span>
              </div>

              {/* Floating Glassmorphism Spec Strip */}
              <div className="mt-4 flex flex-wrap gap-2.5">
                {activeSlide.specs.map((sp) => (
                  <div
                    key={sp.label}
                    className="bg-black/45 backdrop-blur-md border border-white/15 rounded-xl px-4 py-2"
                  >
                    <span className="block text-[10px] uppercase tracking-wider text-zinc-400">{sp.label}</span>
                    <b className="text-xs sm:text-sm font-bold text-white">{sp.value}</b>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={scrollToLaunchList}
                  className="bg-white text-black font-bold text-xs sm:text-sm px-6 py-3 rounded-full hover:bg-zinc-200 transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Explore Launch Lineup <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/emi"
                  className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-medium text-xs sm:text-sm px-5 py-3 rounded-full hover:bg-white/20 transition-colors"
                >
                  Calculate EMI
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar: 4 Rotating Slide Cards + Prev/Pause/Next */}
          <div
            className="absolute inset-x-0 bottom-4 z-20 w-full px-5 sm:px-8 flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
              {currentBatch.map((slide, i) => {
                const isActive = i === slideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setPos({ batchIdx: pos.batchIdx, slideIdx: i })}
                    className={`relative overflow-hidden rounded-xl px-3 py-2 text-left transition-colors cursor-pointer backdrop-blur-md border shrink-0 min-w-[130px] ${
                      isActive
                        ? 'bg-white/15 border-white/35 text-white'
                        : 'bg-black/45 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="block text-[9px] uppercase tracking-wider opacity-75">
                      0{i + 1} / 0{currentBatch.length} · Set {pos.batchIdx + 1}
                    </span>
                    <span className="block text-[11px] font-semibold truncate">{slide.shortLabel}</span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/15">
                      {isActive && !paused && !isHovered && (
                        <span
                          key={`${pos.batchIdx}-${slideIdx}`}
                          className="block h-full bg-white animate-hero-progress"
                        />
                      )}
                      {isActive && (paused || isHovered) && (
                        <span className="block h-full w-full bg-white/70" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused((p) => !p);
                }}
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Launch List */}
      <section id="launched-cars" className="max-w-[1060px] mx-auto px-4 sm:px-6 py-10">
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
