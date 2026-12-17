import React, { useState, useEffect, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, Download, Share2, ZoomIn, ZoomOut, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ImageViewerModal() {
  const { imageViewer, closeImageViewer, showToast } = useApp();
  const [activeCat, setActiveCat] = useState('All');
  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const images = imageViewer?.images || [];

  const categories = useMemo(() => {
    const cats = [...new Set(images.map((im) => im.cat).filter(Boolean))];
    return cats.length > 1 ? ['All', ...cats] : cats;
  }, [images]);

  const filtered = useMemo(() => {
    if (!categories.length || activeCat === 'All') return images;
    return images.filter((im) => im.cat === activeCat);
  }, [images, activeCat, categories]);

  useEffect(() => {
    if (!imageViewer) return;
    setActiveCat('All');
    setIdx(imageViewer.index || 0);
    setZoomed(false);
  }, [imageViewer]);

  useEffect(() => {
    if (!imageViewer) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeImageViewer();
      if (e.key === 'ArrowRight') {
        setZoomed(false);
        setIdx((i) => (i + 1) % Math.max(1, filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setZoomed(false);
        setIdx((i) => (i - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageViewer, filtered.length, closeImageViewer]);

  if (!imageViewer || !filtered.length) return null;

  const safeIdx = Math.min(idx, filtered.length - 1);
  const current = filtered[safeIdx];

  const handleCatClick = (cat) => {
    setActiveCat(cat);
    setIdx(0);
    setZoomed(false);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: current.part || imageViewer.title || 'CarsOne', url: window.location.href });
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
      className="fixed inset-0 z-[60] bg-[#07080c]/95 backdrop-blur-md flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Full image viewer"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-black/40">
        <div className="flex items-center gap-2 overflow-x-auto">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCatClick(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                  activeCat === cat
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {cat}
              </button>
            ))
          ) : (
            <span className="text-sm font-bold text-white truncate">
              {imageViewer.title || current.part || 'Image preview'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={closeImageViewer}
          aria-label="Close image viewer"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Stage */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8"
        onClick={closeImageViewer}
      >
        <div
          className="relative max-w-5xl max-h-full flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={current.src}
            alt={current.part || imageViewer.title || 'Car image'}
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Click to reset zoom' : 'Click to zoom'}
            className={`max-h-[68vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-300 ${
              zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
            }`}
          />
        </div>

        {/* Left / Right Nav */}
        {filtered.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomed(false);
                setIdx((safeIdx - 1 + filtered.length) % filtered.length);
              }}
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomed(false);
                setIdx((safeIdx + 1) % filtered.length);
              }}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Right Side Action Buttons (Zoom, Share, Download) */}
        <div
          className="absolute right-3 sm:right-6 bottom-4 flex flex-col gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Zoom out' : 'Zoom in'}
            className="w-9 h-9 rounded-xl bg-black/60 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleShare}
            title="Share"
            className="w-9 h-9 rounded-xl bg-black/60 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <a
            href={current.src}
            download
            title="Download image"
            className="w-9 h-9 rounded-xl bg-black/60 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>

        {/* Bottom-left Caption Pill */}
        {(current.part || current.credit) && (
          <div
            className="absolute left-3 sm:left-6 bottom-4 max-w-md px-3.5 py-2 rounded-xl bg-black/70 border border-white/10 backdrop-blur-md text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {current.part && <div className="text-xs font-bold">{current.part}</div>}
            {current.credit && <div className="text-[10px] text-white/60 mt-0.5">{current.credit}</div>}
          </div>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-black/50 flex items-center justify-center gap-2.5 overflow-x-auto">
        {filtered.map((im, i) => (
          <button
            key={`${im.src}-${i}`}
            type="button"
            onClick={() => {
              setZoomed(false);
              setIdx(i);
            }}
            className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
              i === safeIdx ? 'border-brand ring-2 ring-brand/40' : 'border-white/15 opacity-60 hover:opacity-100'
            }`}
          >
            <img src={im.src} alt={im.part || ''} className="w-full h-full object-cover" />
            {i === safeIdx && (
              <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-white">
                {safeIdx + 1}/{filtered.length}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
