import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X, ChevronLeft, ChevronRight, Download, Share2, ZoomIn, ZoomOut, Check,
  Image as ImageIcon, Car, Gauge, Monitor, Armchair, Wind, Sliders, Lightbulb,
  Sparkles, Shield, Package, Palette
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFallbackCarImage } from '../services/carImagesApi';

const CAT_ICONS = {
  All: ImageIcon,
  Exterior: Car,
  Dashboard: Gauge,
  Infotainment: Monitor,
  Seats: Armchair,
  AC: Wind,
  'AC & Controls': Wind,
  Control: Sliders,
  Airbags: Shield,
  Boot: Package,
  Highlights: Lightbulb,
  Styling: Sparkles,
  Colours: Palette,
};

function useHorizontalOverflow(ref, deps = []) {
  const [state, setState] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setState({
      left: el.scrollLeft > 4,
      right: maxScroll > 4 && el.scrollLeft < maxScroll - 4,
    });
  }, [ref]);

  useEffect(() => {
    update();
    const timer = setTimeout(update, 80);
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', update);
    };
  }, [update, ...deps]);

  const scrollByAmount = useCallback(
    (dir) => {
      const el = ref.current;
      if (!el) return;
      el.scrollBy({ left: dir * Math.max(220, el.clientWidth * 0.55), behavior: 'smooth' });
    },
    [ref]
  );

  return { canLeft: state.left, canRight: state.right, update, scrollByAmount };
}

export default function ImageViewerModal() {
  const { imageViewer, closeImageViewer, showToast } = useApp();
  const [activeCat, setActiveCat] = useState('All');
  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});
  const [showZoomHint, setShowZoomHint] = useState(false);

  const catStripRef = useRef(null);
  const catBtnRefs = useRef({});
  const thumbStripRef = useRef(null);
  const thumbBtnRefs = useRef({});
  const colorStripRef = useRef(null);

  const images = imageViewer?.images || [];
  const studioModel = imageViewer?.model || null;

  const categories = useMemo(() => {
    const cats = [...new Set(images.map((im) => im.cat).filter(Boolean))];
    return cats.length > 1 ? [...cats, 'All'] : cats;
  }, [images]);

  const filtered = useMemo(() => {
    if (!categories.length || activeCat === 'All') return images;
    return images.filter((im) => im.cat === activeCat);
  }, [images, activeCat, categories]);

  const catOverflow = useHorizontalOverflow(catStripRef, [Boolean(imageViewer), categories.length]);
  const thumbOverflow = useHorizontalOverflow(thumbStripRef, [Boolean(imageViewer), activeCat, filtered.length]);
  const colorOverflow = useHorizontalOverflow(colorStripRef, [Boolean(imageViewer), activeCat, filtered.length]);

  useEffect(() => {
    if (!imageViewer) return;
    const requestedCat = imageViewer.initialCat;
    const initialCat =
      requestedCat && categories.includes(requestedCat)
        ? requestedCat
        : categories.includes('Exterior')
        ? 'Exterior'
        : categories[0] || 'All';
    setActiveCat(initialCat);
    setIdx(imageViewer.index || 0);
    setZoomed(false);
    setFailedUrls({});
    setShowZoomHint(true);
  }, [imageViewer]);

  // Auto-hide the first-image zoom hint cleanly after 3s
  useEffect(() => {
    if (!imageViewer || !showZoomHint) return;
    const t = setTimeout(() => setShowZoomHint(false), 3000);
    return () => clearTimeout(t);
  }, [imageViewer, showZoomHint]);

  const goToIndex = useCallback(
    (nextIdx) => {
      setZoomed(false);
      setShowZoomHint(false);
      setIdx(nextIdx);
    },
    []
  );

  useEffect(() => {
    if (!imageViewer) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeImageViewer();
      if (e.key === 'ArrowRight') {
        goToIndex((idx + 1) % Math.max(1, filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        goToIndex((idx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageViewer, idx, filtered.length, closeImageViewer, goToIndex]);

  const safeIdx = Math.min(idx, Math.max(0, filtered.length - 1));
  const isColoursMode = activeCat === 'Colours';

  // Smart auto-scroll: centers clicked/active thumbnail so clicking the last/last-3rd item smoothly reveals upcoming thumbnails
  useEffect(() => {
    if (!imageViewer || isColoursMode) return;
    const container = thumbStripRef.current;
    const activeBtn = thumbBtnRefs.current[safeIdx];
    if (!container || !activeBtn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    const btnCenterInScroll = container.scrollLeft + (bRect.left - cRect.left) + bRect.width / 2;
    const targetScroll = Math.max(
      0,
      Math.min(container.scrollWidth - container.clientWidth, btnCenterInScroll - container.clientWidth / 2)
    );
    container.scrollTo({ left: targetScroll, behavior: 'smooth' });
  }, [imageViewer, safeIdx, activeCat, filtered.length, isColoursMode]);

  // Keep active category pill nicely visible if top bar overflows on narrower viewports
  useEffect(() => {
    if (!imageViewer) return;
    const container = catStripRef.current;
    const activeBtn = catBtnRefs.current[activeCat];
    if (!container || !activeBtn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    if (bRect.left < cRect.left + 8 || bRect.right > cRect.right - 8) {
      const btnCenter = container.scrollLeft + (bRect.left - cRect.left) + bRect.width / 2;
      const target = Math.max(
        0,
        Math.min(container.scrollWidth - container.clientWidth, btnCenter - container.clientWidth / 2)
      );
      container.scrollTo({ left: target, behavior: 'smooth' });
    }
  }, [imageViewer, activeCat]);

  if (!imageViewer || !filtered.length) return null;

  const current = filtered[safeIdx];
  const fallbackSrc = current.fallbackSrc || getFallbackCarImage(studioModel);
  const displaySrc = failedUrls[current.src] ? fallbackSrc : current.src;

  const handleCatClick = (cat) => {
    setActiveCat(cat);
    setIdx(0);
    setZoomed(false);
    setShowZoomHint(false);
    if (thumbStripRef.current) {
      thumbStripRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const toggleZoom = () => {
    setShowZoomHint(false);
    setZoomed((z) => !z);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: current.part || imageViewer.title || 'CarOne', url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard');
      }
    } catch {
      // ignore cancel
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-white flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Full image viewer"
    >
      {/* Top Category Header Bar (No Scrollbar, Clean Utility Controls) */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 border-b border-line bg-white">
        <div className="relative flex-1 min-w-0 flex items-center gap-1.5">
          {catOverflow.canLeft && (
            <button
              type="button"
              onClick={() => catOverflow.scrollByAmount(-1)}
              aria-label="Scroll categories left"
              className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div
            ref={catStripRef}
            onScroll={catOverflow.update}
            className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
          >
            {categories.length > 0 ? (
              categories.map((cat) => {
                const IconComp = CAT_ICONS[cat] || ImageIcon;
                const active = activeCat === cat;
                return (
                  <button
                    key={cat}
                    ref={(el) => {
                      catBtnRefs.current[cat] = el;
                    }}
                    type="button"
                    onClick={() => handleCatClick(cat)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-brand-soft text-brand border-brand font-semibold'
                        : 'bg-white text-muted border-line hover:border-text/30 hover:text-text'
                    }`}
                  >
                    <IconComp className="w-4 h-4 shrink-0" />
                    {cat === 'All' ? 'Gallery' : cat}
                  </button>
                );
              })
            ) : (
              <span className="text-base font-semibold text-text truncate">
                {imageViewer.title || current.part || 'Image preview'}
              </span>
            )}
          </div>

          {catOverflow.canRight && (
            <button
              type="button"
              onClick={() => catOverflow.scrollByAmount(1)}
              aria-label="Scroll categories right"
              className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean Top-Right Utilities + Close */}
        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-line">
          <button
            type="button"
            onClick={handleShare}
            title="Share"
            aria-label="Share"
            className="w-9 h-9 rounded-full border border-line bg-white hover:border-brand text-muted hover:text-text flex items-center justify-center transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleZoom}
            title={zoomed ? 'Zoom out' : 'Zoom in'}
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              zoomed
                ? 'bg-brand-soft border-brand text-brand'
                : 'bg-white border-line hover:border-brand text-muted hover:text-text'
            }`}
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <a
            href={displaySrc}
            download
            title="Download image"
            aria-label="Download image"
            className="w-9 h-9 rounded-full border border-line bg-white hover:border-brand text-muted hover:text-text flex items-center justify-center transition-colors"
          >
            <Download className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={closeImageViewer}
            aria-label="Close image viewer"
            className="ml-1 w-9 h-9 rounded-full border border-line bg-white hover:bg-surface-2 hover:border-text/30 text-text flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Stage (Large Uniform Showcase Canvas, Clean & Uncluttered) */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-4 sm:px-16 py-4 bg-white">
        <div className="relative w-full max-w-5xl h-[56vh] sm:h-[65vh] flex items-center justify-center">
          <img
            src={displaySrc}
            alt={current.part || imageViewer.title || 'Car image'}
            draggable={false}
            onClick={toggleZoom}
            onDoubleClick={toggleZoom}
            onError={() => {
              if (!failedUrls[current.src]) {
                setFailedUrls((prev) => ({ ...prev, [current.src]: true }));
              }
            }}
            title={zoomed ? 'Click to reset zoom' : 'Click to zoom'}
            className={`w-full h-full object-contain rounded-2xl transition-transform duration-300 ${
              zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
            }`}
          />
          {showZoomHint && !zoomed && !isColoursMode && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-ink/70 text-white text-[10px] font-medium whitespace-nowrap pointer-events-none">
              Click to zoom
            </span>
          )}
        </div>

        {/* Left / Right Image Navigation */}
        {filtered.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToIndex((safeIdx - 1 + filtered.length) % filtered.length)}
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line hover:border-brand text-text flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goToIndex((safeIdx + 1) % filtered.length)}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line hover:border-brand text-text flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Bar: Colours Swatch Picker OR Auto-Scrolling Thumbnail Strip (Zero Scrollbar) */}
      {isColoursMode ? (
        <div className="px-4 sm:px-8 py-3.5 border-t border-line bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-medium text-text">
            {current.colorName || current.part}
          </div>

          <div className="flex items-center gap-2 max-w-full">
            {colorOverflow.canLeft && (
              <button
                type="button"
                onClick={() => colorOverflow.scrollByAmount(-1)}
                aria-label="Scroll colours left"
                className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <div
              ref={colorStripRef}
              onScroll={colorOverflow.update}
              className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-1"
            >
              {filtered.map((im, i) => {
                const isAct = i === safeIdx;
                return (
                  <button
                    key={`${im.colorName}-${i}`}
                    type="button"
                    title={im.colorName}
                    onClick={() => goToIndex(i)}
                    className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center transition cursor-pointer shrink-0 ${
                      isAct ? 'border-brand ring-2 ring-brand/30 scale-105' : 'border-line hover:border-text/40'
                    }`}
                    style={{ backgroundColor: im.hex || '#64748b' }}
                  >
                    {isAct && <Check className="w-4 h-4 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
            {colorOverflow.canRight && (
              <button
                type="button"
                onClick={() => colorOverflow.scrollByAmount(1)}
                aria-label="Scroll colours right"
                className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center cursor-pointer shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-xs font-medium text-muted">
            {safeIdx + 1}/{filtered.length} colours
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-8 py-3 border-t border-line bg-white">
          <div className="max-w-6xl mx-auto flex items-center gap-2">
            {thumbOverflow.canLeft && (
              <button
                type="button"
                onClick={() => thumbOverflow.scrollByAmount(-1)}
                aria-label="Scroll thumbnails left"
                className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center cursor-pointer shrink-0 shadow-xs transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            <div
              ref={thumbStripRef}
              onScroll={thumbOverflow.update}
              className="flex-1 overflow-x-auto no-scrollbar py-0.5"
            >
              <div className="flex items-center gap-2.5 w-max mx-auto px-1">
                {filtered.map((im, i) => {
                  const thumbSrc = failedUrls[im.src] ? im.fallbackSrc || fallbackSrc : im.src;
                  const isAct = i === safeIdx;
                  return (
                    <button
                      key={`${im.src}-${im.part}-${i}`}
                      ref={(el) => {
                        thumbBtnRefs.current[i] = el;
                      }}
                      type="button"
                      onClick={() => goToIndex(i)}
                      className={`relative w-28 sm:w-32 h-16 sm:h-[70px] rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer bg-white ${
                        isAct
                          ? 'border-brand ring-1 ring-brand/25'
                          : 'border-line opacity-75 hover:opacity-100 hover:border-text/30'
                      }`}
                    >
                      <img
                        src={thumbSrc}
                        alt={im.part || ''}
                        onError={() => {
                          if (!failedUrls[im.src]) {
                            setFailedUrls((prev) => ({ ...prev, [im.src]: true }));
                          }
                        }}
                        className="w-full h-full object-contain p-1"
                      />
                      {isAct && (
                        <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-ink/80 text-[10px] font-semibold text-white leading-none">
                          {safeIdx + 1}/{filtered.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {thumbOverflow.canRight && (
              <button
                type="button"
                onClick={() => thumbOverflow.scrollByAmount(1)}
                aria-label="Scroll thumbnails right"
                className="w-8 h-8 rounded-full border border-line bg-white hover:border-brand text-text flex items-center justify-center cursor-pointer shrink-0 shadow-xs transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
