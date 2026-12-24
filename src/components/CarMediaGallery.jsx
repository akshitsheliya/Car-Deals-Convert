import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Palette, Check, Maximize2 } from 'lucide-react';
import { getFallbackCarImage } from '../services/carImagesApi';
import { getModelGallery, UNIVERSAL_PART_GALLERY, getModelColorShots } from '../data/media';
import { useApp } from '../context/AppContext';
import CarLoader from './CarLoader';

const PREVIEW_TABS = [
  { id: 'Overview', label: 'Overview' },
  { id: 'Exterior', label: 'Exterior' },
  { id: 'Infotainment', label: 'Infotainment' },
  { id: 'Dashboard', label: 'Dashboard' },
  { id: 'Seats', label: 'Seats' },
  { id: 'Boot', label: 'Boot' },
  { id: 'Colours', label: 'Colours' },
];

export default function CarMediaGallery({ car }) {
  const { openImageViewer } = useApp();
  const [activeTab, setActiveTab] = useState('Overview');
  const [slideIdx, setSlideIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const tabsRef = useRef(null);
  const fallbackSrc = useMemo(() => getFallbackCarImage(car), [car]);
  const fullGallery = useMemo(() => getModelGallery(car), [car]);
  const colorShots = useMemo(() => getModelColorShots(car), [car]);

  useEffect(() => {
    setActiveTab('Overview');
    setSlideIdx(0);
    setFailedUrls({});
  }, [car.id]);

  const updateScrollArrows = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', updateScrollArrows);
    return () => window.removeEventListener('resize', updateScrollArrows);
  }, [updateScrollArrows]);

  const tabItems = useMemo(() => {
    if (activeTab === 'Overview') {
      const extPrimary = fullGallery.filter((i) => i.cat === 'Exterior').slice(0, 2);
      const dash = UNIVERSAL_PART_GALLERY.dashboard.slice(0, 1).map((i) => ({ ...i, fallbackSrc }));
      const seat = UNIVERSAL_PART_GALLERY.seats.slice(0, 1).map((i) => ({ ...i, fallbackSrc }));
      const highlight = UNIVERSAL_PART_GALLERY.highlights.slice(0, 1).map((i) => ({ ...i, fallbackSrc }));
      const boot = UNIVERSAL_PART_GALLERY.boot.slice(0, 1).map((i) => ({ ...i, fallbackSrc }));
      return [...extPrimary, ...dash, ...seat, ...highlight, ...boot];
    }
    if (activeTab === 'Colours') {
      return colorShots;
    }
    return fullGallery.filter((i) => i.cat === activeTab);
  }, [activeTab, fullGallery, colorShots, fallbackSrc]);

  const safeIdx = Math.min(slideIdx, Math.max(0, tabItems.length - 1));
  const currentItem = tabItems[safeIdx] || tabItems[0];

  const mainSrc = currentItem
    ? failedUrls[currentItem.src]
      ? currentItem.fallbackSrc || fallbackSrc
      : currentItem.src
    : fallbackSrc;

  useEffect(() => {
    setImgLoaded(false);
  }, [mainSrc]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSlideIdx(0);
  };

  const handlePrev = () => {
    if (!tabItems.length) return;
    setSlideIdx((i) => (i - 1 + tabItems.length) % tabItems.length);
  };

  const handleNext = () => {
    if (!tabItems.length) return;
    setSlideIdx((i) => (i + 1) % tabItems.length);
  };

  const handleOpenLightbox = () => {
    const targetCat = activeTab === 'Overview' ? 'Exterior' : activeTab;
    openImageViewer(fullGallery, 0, car.full, car, targetCat);
  };

  const scrollTabs = (dir) => {
    const el = tabsRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 160, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      {/* Direct Borderless CarWale-Style Preview Stage (No nested box, no clutter) */}
      <div className="relative h-[280px] sm:h-[340px] flex items-center justify-center bg-surface">
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface z-10 pointer-events-none">
            <CarLoader size="md" label="Loading preview..." />
          </div>
        )}

        <img
          src={mainSrc}
          alt={currentItem?.part || car.full}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            if (currentItem && !failedUrls[currentItem.src]) {
              setFailedUrls((prev) => ({ ...prev, [currentItem.src]: true }));
            }
            setImgLoaded(true);
          }}
          onClick={handleOpenLightbox}
          className={`w-full h-full object-contain rounded-xl transition-opacity duration-200 cursor-pointer ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Subtle Top-Right Full View Expand Button */}
        <button
          type="button"
          onClick={handleOpenLightbox}
          title="Open full view"
          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 border border-line/80 hover:border-brand text-muted hover:text-brand flex items-center justify-center cursor-pointer shadow-xs transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        {/* Left / Right Navigation Arrows */}
        {tabItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous preview"
              className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-line/80 hover:border-brand text-text flex items-center justify-center cursor-pointer shadow-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next preview"
              className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-line/80 hover:border-brand text-text flex items-center justify-center cursor-pointer shadow-sm transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Bottom-Left Palette Icon Button */}
        <div className="absolute left-2 bottom-2 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleTabChange(activeTab === 'Colours' ? 'Overview' : 'Colours')}
            title="View car colours"
            className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shadow-sm transition-colors ${
              activeTab === 'Colours'
                ? 'bg-brand text-white border-brand'
                : 'bg-white text-text border-line hover:border-brand'
            }`}
          >
            <Palette className="w-4 h-4" />
          </button>

          {activeTab === 'Colours' && currentItem?.colorName && (
            <span className="px-2.5 py-1 rounded-full bg-white/95 border border-line text-[11px] font-medium text-text shadow-xs">
              {currentItem.colorName}
            </span>
          )}
        </div>

        {/* Bottom-Center Slider Dots OR Inline Colour Swatches */}
        {activeTab === 'Colours' ? (
          <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border border-line shadow-sm max-w-[65%] overflow-x-auto no-scrollbar">
            {colorShots.map((c, i) => {
              const isAct = i === safeIdx;
              return (
                <button
                  key={c.colorName}
                  type="button"
                  title={c.colorName}
                  onClick={() => setSlideIdx(i)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition ${
                    isAct ? 'ring-2 ring-brand ring-offset-1 border-brand' : 'border-zinc-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {isAct && <Check className="w-3 h-3 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>
        ) : (
          tabItems.length > 1 && (
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-200/80">
              {tabItems.slice(0, 7).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === safeIdx ? 'w-4 bg-brand' : 'w-1.5 bg-white/90 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          )
        )}
      </div>

      {/* Category Pills Row with Left/Right Scroll Arrows & Zero Scrollbar */}
      <div className="relative flex items-center">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollTabs(-1)}
            aria-label="Scroll categories left"
            className="absolute left-0 z-10 w-8 h-8 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-muted hover:text-text cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div
          ref={tabsRef}
          onScroll={updateScrollArrows}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full px-1 py-0.5 pr-9"
        >
          {PREVIEW_TABS.map((t) => {
            const isAct = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabChange(t.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-normal border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isAct
                    ? 'border-brand text-brand bg-brand-soft/30 font-medium'
                    : 'border-line bg-surface text-muted hover:text-text hover:border-text/30'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollTabs(1)}
            aria-label="Scroll categories right"
            className="absolute right-0 z-10 w-8 h-8 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-muted hover:text-text cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
