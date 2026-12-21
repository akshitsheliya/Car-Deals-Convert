import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X, ChevronLeft, ChevronRight, Download, Share2, ZoomIn, ZoomOut, Rotate3d, Play, Pause,
  Image as ImageIcon, Car, Gauge, Monitor, Armchair, Wind, Sliders, Lightbulb, Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AVAILABLE_COLORS, getModel360Frames, getFallbackCarImage } from '../services/carImagesApi';

const CAT_ICONS = {
  '360° Studio': Rotate3d,
  All: ImageIcon,
  Exterior: Car,
  Dashboard: Gauge,
  Infotainment: Monitor,
  Seats: Armchair,
  AC: Wind,
  'AC & Controls': Wind,
  Control: Sliders,
  Highlights: Lightbulb,
  Styling: Sparkles,
};

export default function ImageViewerModal() {
  const { imageViewer, closeImageViewer, showToast } = useApp();
  const [activeCat, setActiveCat] = useState('All');
  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [colorSlug, setColorSlug] = useState('');
  const [autoSpin, setAutoSpin] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});

  const dragStartX = useRef(null);
  const dragStartIdx = useRef(0);

  const images = imageViewer?.images || [];
  const studioModel = imageViewer?.model || null;

  const studioFrames = useMemo(
    () => (studioModel ? getModel360Frames(studioModel, colorSlug, 1200) : []),
    [studioModel, colorSlug]
  );

  const categories = useMemo(() => {
    const cats = [...new Set(images.map((im) => im.cat).filter(Boolean))];
    const base = cats.length > 1 ? [...cats, 'All'] : cats;
    return studioModel ? ['360° Studio', ...base] : base;
  }, [images, studioModel]);

  const filtered = useMemo(() => {
    if (activeCat === '360° Studio') {
      return studioFrames.map((f) => ({
        src: f.src,
        fallbackSrc: f.fallbackSrc,
        part: `${studioModel?.full || ''} — ${f.name}`,
        credit: 'CarImagesAPI 360° Studio',
      }));
    }
    if (!categories.length || activeCat === 'All') return images;
    return images.filter((im) => im.cat === activeCat);
  }, [images, activeCat, categories, studioFrames, studioModel]);

  useEffect(() => {
    if (!imageViewer) return;
    const initialCat = categories.includes('Exterior')
      ? 'Exterior'
      : categories.includes('360° Studio')
      ? '360° Studio'
      : categories[0] || 'All';
    setActiveCat(initialCat);
    setIdx(imageViewer.index || 0);
    setZoomed(false);
    setColorSlug('');
    setAutoSpin(false);
    setFailedUrls({});
  }, [imageViewer]);

  useEffect(() => {
    if (!autoSpin || activeCat !== '360° Studio' || filtered.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % filtered.length), 650);
    return () => clearInterval(t);
  }, [autoSpin, activeCat, filtered.length]);

  useEffect(() => {
    if (!imageViewer) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeImageViewer();
      if (e.key === 'ArrowRight') {
        setZoomed(false);
        setAutoSpin(false);
        setIdx((i) => (i + 1) % Math.max(1, filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setZoomed(false);
        setAutoSpin(false);
        setIdx((i) => (i - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageViewer, filtered.length, closeImageViewer]);

  if (!imageViewer || !filtered.length) return null;

  const safeIdx = Math.min(idx, filtered.length - 1);
  const current = filtered[safeIdx];
  const fallbackSrc = current.fallbackSrc || getFallbackCarImage(studioModel);
  const displaySrc = failedUrls[current.src] ? fallbackSrc : current.src;

  const handleCatClick = (cat) => {
    setActiveCat(cat);
    setIdx(0);
    setZoomed(false);
    setAutoSpin(false);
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

  const onPointerDown = (e) => {
    if (activeCat !== '360° Studio') return;
    setAutoSpin(false);
    dragStartX.current = e.clientX;
    dragStartIdx.current = safeIdx;
  };
  const onPointerMove = (e) => {
    if (dragStartX.current === null || activeCat !== '360° Studio') return;
    const dx = e.clientX - dragStartX.current;
    const step = Math.round(dx / 40);
    if (step !== 0) {
      const next = ((dragStartIdx.current - step) % filtered.length + filtered.length) % filtered.length;
      if (next !== idx) setIdx(next);
    }
  };
  const onPointerUp = () => {
    dragStartX.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-white flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Full image viewer"
    >
      {/* Top Category Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-line bg-white">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {categories.length > 0 ? (
            categories.map((cat) => {
              const IconComp = CAT_ICONS[cat] || ImageIcon;
              const active = activeCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCatClick(cat)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-brand-soft text-brand border-brand'
                      : 'bg-white text-muted border-line hover:border-text/30 hover:text-text'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  {cat === 'All' ? 'Gallery' : cat}
                </button>
              );
            })
          ) : (
            <span className="text-sm font-bold text-text truncate">
              {imageViewer.title || current.part || 'Image preview'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={closeImageViewer}
          aria-label="Close image viewer"
          className="w-9 h-9 rounded-full border border-line bg-white hover:bg-surface-2 text-text flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className={`relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8 bg-white ${
          activeCat === '360° Studio' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div className="relative max-w-5xl max-h-full flex items-center justify-center">
          <img
            src={displaySrc}
            alt={current.part || imageViewer.title || 'Car image'}
            draggable={false}
            onClick={() => {
              if (activeCat !== '360° Studio') setZoomed((z) => !z);
            }}
            onDoubleClick={() => setZoomed((z) => !z)}
            onError={() => {
              if (!failedUrls[current.src]) {
                setFailedUrls((prev) => ({ ...prev, [current.src]: true }));
              }
            }}
            title={zoomed ? 'Click to reset zoom' : 'Double-click to zoom'}
            className={`max-h-[58vh] w-auto max-w-full object-contain rounded-xl transition-transform duration-300 ${
              zoomed ? 'scale-150 cursor-zoom-out' : activeCat === '360° Studio' ? '' : 'scale-100 cursor-zoom-in'
            }`}
          />
          {!zoomed && (
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-medium pointer-events-none">
              {activeCat === '360° Studio' ? 'Drag horizontally to rotate 360°' : 'Click or double-click to zoom'}
            </span>
          )}
        </div>

        {/* Left / Right Nav */}
        {filtered.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setAutoSpin(false);
                setIdx((safeIdx - 1 + filtered.length) % filtered.length);
              }}
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line hover:border-brand text-text flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setAutoSpin(false);
                setIdx((safeIdx + 1) % filtered.length);
              }}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line hover:border-brand text-text flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Right Side Action Buttons */}
        <div className="absolute right-3 sm:right-6 top-4 flex flex-col gap-2">
          {activeCat === '360° Studio' && (
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              title={autoSpin ? 'Pause 360° spin' : 'Auto-rotate 360°'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                autoSpin ? 'bg-brand text-white border-brand' : 'bg-white border-line hover:border-brand text-text'
              }`}
            >
              {autoSpin ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            title="Share"
            className="w-9 h-9 rounded-xl bg-white border border-line hover:border-brand text-text flex items-center justify-center transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Zoom out' : 'Zoom in'}
            className="w-9 h-9 rounded-xl bg-white border border-line hover:border-brand text-text flex items-center justify-center transition-colors cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <a
            href={displaySrc}
            download
            title="Download image"
            className="w-9 h-9 rounded-xl bg-white border border-line hover:border-brand text-text flex items-center justify-center transition-colors"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>

        {/* Bottom-left Caption Pill + Studio Color Swatches */}
        <div className="absolute left-3 sm:left-6 bottom-3 flex flex-wrap items-center gap-3">
          {(current.part || current.credit) && (
            <div className="max-w-md px-3.5 py-2 rounded-xl bg-ink/85 text-white">
              {current.part && <div className="text-xs font-bold">{current.part}</div>}
              {current.credit && <div className="text-[10px] text-white/70 mt-0.5">{current.credit}</div>}
            </div>
          )}

          {activeCat === '360° Studio' && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-line">
              {AVAILABLE_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => setColorSlug(c.slug)}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                    colorSlug === c.slug ? 'border-brand scale-110' : 'border-line'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className="px-4 sm:px-6 py-3 border-t border-line bg-surface-2/60 flex items-center justify-center gap-2.5 overflow-x-auto">
        {filtered.map((im, i) => {
          const thumbSrc = failedUrls[im.src] ? im.fallbackSrc || fallbackSrc : im.src;
          return (
            <button
              key={`${im.src}-${im.part}-${i}`}
              type="button"
              onClick={() => {
                setZoomed(false);
                setAutoSpin(false);
                setIdx(i);
              }}
              className={`relative w-28 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-colors cursor-pointer bg-white ${
                i === safeIdx ? 'border-brand' : 'border-line opacity-70 hover:opacity-100'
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
                className="w-full h-full object-cover"
              />
              {i === safeIdx && (
                <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-ink/80 text-[10px] font-bold text-white">
                  {safeIdx + 1}/{filtered.length}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
