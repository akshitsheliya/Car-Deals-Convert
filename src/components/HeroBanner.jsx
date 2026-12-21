import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles, Maximize2 } from 'lucide-react';
import { HERO_SLIDES } from '../data/media';
import { useApp } from '../context/AppContext';

export default function HeroBanner() {
  const { openImageViewer } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered || HERO_SLIDES.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered, slideIdx]);

  const activeSlide = HERO_SLIDES[slideIdx] || HERO_SLIDES[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleOpenGallery = () => {
    openImageViewer(
      HERO_SLIDES.map((s) => ({
        src: s.image,
        part: `${s.name} — ${s.shortLabel}`,
        cat: 'Exterior',
        credit: s.brand,
      })),
      slideIdx,
      activeSlide.name
    );
  };

  return (
    <section className="relative bg-zinc-950 text-white overflow-hidden border-b border-line" aria-label="Featured flagship showcase">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleOpenGallery}
        className="relative h-[460px] sm:h-[520px] lg:h-[580px] w-full overflow-hidden bg-zinc-950 cursor-pointer group"
      >
        {/* Full-Bleed Crossfading 4K Slides */}
        {HERO_SLIDES.map((slide, i) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.name}
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'auto'}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
              i === slideIdx ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}

        {/* Multi-stop Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent pointer-events-none z-10" />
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
          <Maximize2 className="w-3.5 h-3.5" /> Full Gallery ({HERO_SLIDES.length})
        </button>

        {/* Left-Aligned Luxury Content (full-width edge padding, no side gap) */}
        <div
          className="relative z-20 h-full w-full px-5 sm:px-8 flex flex-col justify-end pb-24 sm:pb-28"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-w-2xl">
            <div className="mb-3">
              <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-full inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {activeSlide.badge}
              </span>
            </div>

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
                to={activeSlide.link}
                className="bg-white text-black font-bold text-xs sm:text-sm px-6 py-3 rounded-full hover:bg-zinc-200 transition-colors inline-flex items-center gap-2"
              >
                Explore 360° &amp; Specs <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleOpenGallery}
                className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-medium text-xs sm:text-sm px-5 py-3 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                View Track Photos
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
            {HERO_SLIDES.map((slide, i) => {
              const isActive = i === slideIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`relative overflow-hidden rounded-xl px-3 py-2 text-left transition-colors cursor-pointer backdrop-blur-md border shrink-0 min-w-[115px] ${
                    isActive
                      ? 'bg-white/15 border-white/35 text-white'
                      : 'bg-black/45 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[9px] uppercase tracking-wider opacity-75">
                    0{i + 1} / 0{HERO_SLIDES.length}
                  </span>
                  <span className="block text-[11px] font-semibold truncate">{slide.shortLabel}</span>
                  {/* Animated Progress Bar on Active Slide */}
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/15">
                    {isActive && !isHovered && (
                      <span key={slideIdx} className="block h-full bg-white animate-hero-progress" />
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
