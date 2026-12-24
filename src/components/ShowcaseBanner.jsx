import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ShowcaseBanner({
  batches,
  allSlides,
  ariaLabel = 'Featured car showcase',
  headingLevel = 'h2',
  galleryCategory = 'Exterior',
  showPauseButton = false,
  showSetLabel = false,
  intervalMs = 3200,
  getSlideMeta,
}) {
  const { openImageViewer } = useApp();
  const [pos, setPos] = useState({ batchIdx: 0, slideIdx: 0 });
  const [paused, setPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const flatSlides = useMemo(
    () => allSlides || batches.flatMap((b) => b.slides),
    [allSlides, batches]
  );

  const currentBatch = batches[pos.batchIdx] || batches[0];
  const slides = currentBatch?.slides || [];
  const slideIdx = Math.min(pos.slideIdx, Math.max(0, slides.length - 1));
  const activeSlide = slides[slideIdx] || slides[0];

  useEffect(() => {
    if (paused || isHovered || slides.length <= 1) return;
    const timer = setInterval(() => {
      setPos((prev) => {
        const curSlides = batches[prev.batchIdx]?.slides || [];
        if (prev.slideIdx < curSlides.length - 1) {
          return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
        }
        return { batchIdx: (prev.batchIdx + 1) % batches.length, slideIdx: 0 };
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, isHovered, batches, slides.length, intervalMs]);

  if (!activeSlide) return null;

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
      const curSlides = batches[prev.batchIdx]?.slides || [];
      if (prev.slideIdx < curSlides.length - 1) {
        return { batchIdx: prev.batchIdx, slideIdx: prev.slideIdx + 1 };
      }
      return { batchIdx: (prev.batchIdx + 1) % batches.length, slideIdx: 0 };
    });
  };

  const handleOpenGallery = () => {
    const globalIdx = flatSlides.findIndex((s) => s.id === activeSlide.id);
    openImageViewer(
      flatSlides.map((s) => ({
        src: s.image,
        part: `${s.name} — ${s.shortLabel}`,
        cat: galleryCategory,
        credit: s.brand,
      })),
      globalIdx >= 0 ? globalIdx : 0,
      activeSlide.name
    );
  };

  const meta = getSlideMeta ? getSlideMeta({ activeSlide, currentBatch, handleOpenGallery }) : {};
  const HeadingTag = headingLevel === 'h1' ? 'h1' : 'h2';

  return (
    <section
      className="relative z-10 bg-zinc-950 text-white overflow-hidden border-b border-line"
      aria-label={ariaLabel}
    >
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleOpenGallery}
        className="relative h-[440px] sm:h-[500px] lg:h-[560px] w-full overflow-hidden bg-zinc-950 cursor-pointer group"
      >
        {/* Full-Bleed Fast-Crossfade Car Photography */}
        {slides.map((slide, i) => {
          const isCurrent = i === slideIdx;
          return (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.name}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ease-out ${
                isCurrent ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Refined Left & Bottom Editorial Vignette (keeps the car bright & clear) */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none z-10" />

        {/* Clean Architectural Title & Specs Overlay */}
        <div
          className="relative z-20 h-full w-full px-5 sm:px-8 flex flex-col justify-end pb-20 sm:pb-24"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-w-xl">
            <p className="text-white/75 text-[11px] font-medium uppercase tracking-[0.2em] mb-1.5">
              {activeSlide.brand}
            </p>

            <HeadingTag className="text-2xl sm:text-4xl lg:text-[42px] font-semibold text-white tracking-[-0.02em] leading-[1.12]">
              {activeSlide.name}
            </HeadingTag>

            <p className="text-white/80 text-xs sm:text-sm font-normal max-w-lg mt-2 leading-relaxed">
              {activeSlide.tagline}
            </p>

            {/* Clean Inline Price + Key Specs Row (no bulky overlay boxes) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-white/60">
                  {meta.priceLabel || 'Starting at'}
                </span>
                <span className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {activeSlide.price}
                </span>
              </div>

              {activeSlide.specs?.length > 0 && (
                <div className="hidden sm:block h-7 w-px bg-white/20" aria-hidden="true" />
              )}

              {activeSlide.specs?.map((sp) => (
                <div key={sp.label}>
                  <span className="block text-[10px] uppercase tracking-wider text-white/55">
                    {sp.label}
                  </span>
                  <span className="text-xs sm:text-[13px] font-semibold text-white">
                    {sp.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Clean Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {meta.primaryOnClick ? (
                <button
                  type="button"
                  onClick={meta.primaryOnClick}
                  className="bg-white text-zinc-950 font-semibold text-xs sm:text-[13px] px-5 py-2.5 rounded-lg hover:bg-zinc-100 transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {meta.primaryText || 'Explore'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Link
                  to={meta.primaryLink || activeSlide.link || '/new-cars'}
                  className="bg-white text-zinc-950 font-semibold text-xs sm:text-[13px] px-5 py-2.5 rounded-lg hover:bg-zinc-100 transition-colors inline-flex items-center gap-2"
                >
                  {meta.primaryText || 'Explore'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

              {meta.secondaryLink ? (
                <Link
                  to={meta.secondaryLink}
                  className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-medium text-xs sm:text-[13px] px-4 py-2.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  {meta.secondaryText || 'Calculate EMI'}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={meta.secondaryOnClick || handleOpenGallery}
                  className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-medium text-xs sm:text-[13px] px-4 py-2.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                >
                  {meta.secondaryText || 'View Photos'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Progress Tabs + Controls */}
        <div
          className="absolute inset-x-0 bottom-4 z-20 w-full px-5 sm:px-8 flex items-center justify-between gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1">
            {slides.map((slide, i) => {
              const isActive = i === slideIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setPos({ batchIdx: pos.batchIdx, slideIdx: i })}
                  className={`relative overflow-hidden rounded-lg px-3 py-1.5 text-left transition-colors cursor-pointer backdrop-blur-md border shrink-0 min-w-[115px] ${
                    isActive
                      ? 'bg-white/15 border-white/35 text-white'
                      : 'bg-black/45 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[9px] uppercase tracking-wider opacity-75">
                    0{i + 1} / 0{slides.length}
                    {showSetLabel ? ` · Set ${pos.batchIdx + 1}` : ''}
                  </span>
                  <span className="block text-[11px] font-medium truncate">{slide.shortLabel}</span>
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/15">
                    {isActive && !paused && !isHovered && (
                      <span
                        key={`${pos.batchIdx}-${slideIdx}`}
                        style={{ animationDuration: `${intervalMs}ms` }}
                        className="block h-full bg-white animate-hero-progress"
                      />
                    )}
                    {isActive && (paused || isHovered) && (
                      <span className="block h-full w-full bg-white/75" />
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
            {showPauseButton && (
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
            )}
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
