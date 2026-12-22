import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Maximize2 } from 'lucide-react';
import { HERO_SLIDES, HERO_ROLLS_PICKS } from '../data/media';
import { useApp } from '../context/AppContext';

export default function HeroBanner() {
  const { openImageViewer } = useApp();
  const [pos, setPos] = useState({ batchIdx: 0, slideIdx: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const batches = useMemo(
    () => [
      { id: 'bmw', label: 'BMW Flagship Series', shortName: 'BMW (6)', slides: HERO_SLIDES },
      {
        id: 'rolls',
        label: 'Rolls-Royce Bespoke Collection',
        shortName: 'Rolls-Royce (5)',
        slides: HERO_ROLLS_PICKS.slice(0, 5),
      },
    ],
    []
  );

  const allSlides = useMemo(() => batches.flatMap((b) => b.slides), [batches]);
  const currentBatch = batches[pos.batchIdx] || batches[0];
  const slides = currentBatch.slides;
  const slideIdx = Math.min(pos.slideIdx, slides.length - 1);
  const activeSlide = slides[slideIdx] || slides[0];

  useEffect(() => {
    if (isHovered || slides.length <= 1) return;
    const timer = setInterval(() => {
      setPos((prev) => {
        const curSlides = batches[prev.batchIdx].slides;
        if (prev.slideIdx < curSlides.length - 1) {
          return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
        }
        return { batchIdx: (prev.batchIdx + 1) % batches.length, slideIdx: 0 };
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered, batches]);

  const handlePrev = (e) => {
    e.stopPropagation();
    setPos((prev) => {
      if (prev.slideIdx > 0) {
        return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx - 1 };
      }
      const prevBatchIdx = (prev.batchIdx - 1 + batches.length) % batches.length;
      return { batchIdx: prevBatchIdx, slideIdx: batches[prevBatchIdx].slides.length - 1 };
    });
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setPos((prev) => {
      const curSlides = batches[prev.batchIdx].slides;
      if (prev.slideIdx < curSlides.length - 1) {
        return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
      }
      return { batchIdx: (prev.batchIdx + 1) % batches.length, slideIdx: 0 };
    });
  };

  const handleOpenGallery = () => {
    const globalIdx = allSlides.findIndex((s) => s.id === activeSlide.id);
    openImageViewer(
      allSlides.map((s) => ({
        src: s.image,
        part: `${s.name} — ${s.shortLabel}`,
        cat: 'Exterior',
        credit: s.brand,
      })),
      globalIdx >= 0 ? globalIdx : 0,
      activeSlide.name
    );
  };

  const isRolls = currentBatch.id === 'rolls';
  const primaryLink = isRolls ? '/new-launches' : activeSlide.link;
  const primaryText = isRolls ? 'Explore Rolls-Royce Launches' : 'Explore 360° & Specs';
  const secondaryText = isRolls ? 'View Bespoke Photos' : 'View Track Photos';

  return (
    <section className="relative bg-zinc-950 text-white overflow-hidden border-b border-line" aria-label="Featured flagship showcase">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleOpenGallery}
        className="relative h-[460px] sm:h-[520px] lg:h-[580px] w-full overflow-hidden bg-zinc-950 cursor-pointer group"
      >
        {/* Full-Bleed Crossfading 4K Slides (zero side gaps) */}
        {slides.map((slide, i) => {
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
          <Maximize2 className="w-3.5 h-3.5" /> Full Gallery ({allSlides.length})
        </button>

        {/* Left-Aligned Luxury Content (full-width edge padding, no side gap) */}
        <div
          className="relative z-20 h-full w-full px-5 sm:px-8 flex flex-col justify-end pb-24 sm:pb-28"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-w-2xl">
            <p className="text-zinc-300 font-mono tracking-widest text-[11px] uppercase mb-1.5">
              {activeSlide.brand}
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.08] drop-shadow-md">
              {activeSlide.name}
            </h2>

            <p className="text-zinc-300 text-xs sm:text-sm lg:text-base font-normal max-w-xl mt-2.5">
              {activeSlide.tagline}
            </p>

            {/* Price Callout */}
            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-[11px] uppercase tracking-widest text-zinc-400">Starting at</span>
              <span className="text-2xl lg:text-3xl font-extrabold text-white">{activeSlide.price}</span>
            </div>

            {/* Floating Glassmorphism Spec Strip (3 Bento Micro-Badges) */}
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

            {/* Apple-Style Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to={primaryLink}
                className="bg-white text-black font-bold text-xs sm:text-sm px-6 py-3 rounded-full hover:bg-zinc-200 transition-colors inline-flex items-center gap-2"
              >
                {primaryText} <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleOpenGallery}
                className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-medium text-xs sm:text-sm px-5 py-3 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                {secondaryText}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Tesla-Style Mini Progress Cards + Prev/Next */}
        <div
          className="absolute inset-x-0 bottom-4 z-20 w-full px-5 sm:px-8 flex items-center justify-between gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
            {slides.map((slide, i) => {
              const isActive = i === slideIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setPos({ batchIdx: pos.batchIdx, slideIdx: i })}
                  className={`relative overflow-hidden rounded-xl px-3 py-2 text-left transition-colors cursor-pointer backdrop-blur-md border shrink-0 min-w-[115px] ${
                    isActive
                      ? 'bg-white/15 border-white/35 text-white'
                      : 'bg-black/45 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[9px] uppercase tracking-wider opacity-75">
                    0{i + 1} / 0{slides.length}
                  </span>
                  <span className="block text-[11px] font-semibold truncate">{slide.shortLabel}</span>
                  {/* Animated Progress Bar on Active Slide */}
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/15">
                    {isActive && !isHovered && (
                      <span key={`${pos.batchIdx}-${slideIdx}`} className="block h-full bg-white animate-hero-progress" />
                    )}
                    {isActive && isHovered && <span className="block h-full w-full bg-white/70" />}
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
  );
}
