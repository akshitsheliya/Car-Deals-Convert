import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Rotate3d, Play, Pause, Maximize2, ChevronLeft, ChevronRight, Image as ImageIcon
} from 'lucide-react';
import CarLoader from './CarLoader';
import { AVAILABLE_COLORS, getModel360Frames, getFallbackCarImage } from '../services/carImagesApi';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';

export default function Car3DStudio({ model }) {
  const { openImageViewer } = useApp();
  const [mode, setMode] = useState('360'); // '360' | 'gallery'
  const [angleIdx, setAngleIdx] = useState(0);
  const [colorSlug, setColorSlug] = useState('');
  const [autoSpin, setAutoSpin] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});

  const dragStartX = useRef(null);
  const dragStartIdx = useRef(0);

  const frames = useMemo(() => getModel360Frames(model, colorSlug, 1200), [model, colorSlug]);
  const galleryItems = useMemo(() => getModelGallery(model), [model]);
  const fallbackSrc = useMemo(() => getFallbackCarImage(model), [model]);

  // Reset when model changes
  useEffect(() => {
    setAngleIdx(0);
    setGalleryIdx(0);
    setColorSlug('');
    setAutoSpin(false);
    setFailedUrls({});
  }, [model.id]);

  // Preload 360 frames in background for smooth scrubbing
  useEffect(() => {
    frames.forEach((f) => {
      const img = new Image();
      img.src = f.src;
    });
  }, [frames]);

  // Auto-spin timer
  useEffect(() => {
    if (!autoSpin || mode !== '360') return;
    const t = setInterval(() => {
      setAngleIdx((i) => (i + 1) % frames.length);
    }, 650);
    return () => clearInterval(t);
  }, [autoSpin, mode, frames.length]);

  const activeFrame = frames[angleIdx] || frames[0];
  const activeGallery = galleryItems[galleryIdx] || galleryItems[0];

  const currentSrc =
    mode === '360'
      ? failedUrls[activeFrame.src]
        ? fallbackSrc
        : activeFrame.src
      : failedUrls[activeGallery?.src]
      ? activeGallery?.fallbackSrc || fallbackSrc
      : activeGallery?.src || fallbackSrc;

  useEffect(() => {
    setImgLoaded(false);
  }, [currentSrc]);

  const handlePointerDown = (e) => {
    if (mode !== '360') return;
    setAutoSpin(false);
    dragStartX.current = e.clientX;
    dragStartIdx.current = angleIdx;
  };

  const handlePointerMove = (e) => {
    if (dragStartX.current === null || mode !== '360') return;
    const dx = e.clientX - dragStartX.current;
    const step = Math.round(dx / 38);
    if (step !== 0) {
      const next = ((dragStartIdx.current - step) % frames.length + frames.length) % frames.length;
      if (next !== angleIdx) setAngleIdx(next);
    }
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const activeColorObj = AVAILABLE_COLORS.find((c) => c.slug === colorSlug) || AVAILABLE_COLORS[0];

  const openFullStudio = () => {
    openImageViewer(galleryItems, mode === 'gallery' ? galleryIdx : 0, model.full, model);
  };

  return (
    <div className="space-y-4">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-surface-2 border border-line">
          <button
            type="button"
            onClick={() => setMode('360')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === '360' ? 'bg-surface text-brand border border-line' : 'text-muted hover:text-text'
            }`}
          >
            <Rotate3d className="w-3.5 h-3.5" /> 3D / 360° Studio
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setMode('gallery');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'gallery' ? 'bg-surface text-brand border border-line' : 'text-muted hover:text-text'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Photo Gallery
          </button>
        </div>

        <div className="flex items-center gap-2">
          {mode === '360' && (
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                autoSpin
                  ? 'bg-brand text-white border-brand'
                  : 'bg-surface border-line text-text hover:border-brand'
              }`}
            >
              {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoSpin ? 'Pause spin' : 'Auto-rotate'}
            </button>
          )}
          <button
            type="button"
            onClick={openFullStudio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-surface hover:border-brand text-xs font-semibold text-text transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Full studio
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative h-72 sm:h-96 rounded-2xl overflow-hidden flex items-center justify-center border border-line select-none ${
          mode === '360' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        }`}
        style={{
          background:
            mode === '360'
              ? 'radial-gradient(circle at 50% 62%, #ffffff 0%, #f1f5f9 62%, #e2e8f0 100%)'
              : 'var(--surface-2)',
        }}
        onClick={() => {
          if (mode === 'gallery') openFullStudio();
        }}
      >
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-2/80 z-10 pointer-events-none">
            <CarLoader size="md" label="Loading preview..." />
          </div>
        )}

        <img
          src={currentSrc}
          alt={mode === '360' ? `${model.full} ${activeFrame.name}` : activeGallery?.part || model.full}
          draggable={false}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setFailedUrls((prev) => ({ ...prev, [currentSrc]: true }));
            setImgLoaded(true);
          }}
          className={`max-h-full w-full transition-opacity duration-200 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          } ${mode === '360' ? 'object-contain p-4 sm:p-6' : 'object-cover h-full'}`}
        />

        {/* Floor turntable ring in 360 mode */}
        {mode === '360' && (
          <div className="pointer-events-none absolute inset-x-10 bottom-4 flex flex-col items-center gap-1">
            <div className="w-full max-w-md h-4 rounded-[100%] border border-slate-400/35 border-t-transparent" />
            <span className="px-3 py-0.5 rounded-full bg-ink/75 text-white text-[10px] font-semibold tracking-wide inline-flex items-center gap-1.5">
              <Rotate3d className="w-3 h-3" /> Drag to rotate · {activeFrame.name}
            </span>
          </div>
        )}

        {/* Caption in gallery mode */}
        {mode === 'gallery' && activeGallery?.part && (
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-ink/80 text-white text-[11px] font-semibold flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            {activeGallery.part}
          </div>
        )}

        {/* Left/Right Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoSpin(false);
            if (mode === '360') {
              setAngleIdx((i) => (i - 1 + frames.length) % frames.length);
            } else {
              setGalleryIdx((i) => (i - 1 + galleryItems.length) % galleryItems.length);
            }
          }}
          aria-label="Previous angle"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 border border-line hover:border-brand text-text flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoSpin(false);
            if (mode === '360') {
              setAngleIdx((i) => (i + 1) % frames.length);
            } else {
              setGalleryIdx((i) => (i + 1) % galleryItems.length);
            }
          }}
          aria-label="Next angle"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/90 border border-line hover:border-brand text-text flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Angle / Thumbnail Strip */}
      {mode === '360' ? (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {frames.map((f, i) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setAngleIdx(i);
              }}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                i === angleIdx
                  ? 'bg-brand-soft text-brand border-brand'
                  : 'bg-surface border-line text-muted hover:text-text'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {galleryItems.slice(0, 10).map((g, i) => (
            <button
              key={`${g.src}-${i}`}
              type="button"
              onClick={() => setGalleryIdx(i)}
              className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer bg-white ${
                i === galleryIdx ? 'border-brand' : 'border-line opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={failedUrls[g.src] ? g.fallbackSrc || fallbackSrc : g.src}
                alt={g.part}
                onError={() => setFailedUrls((prev) => ({ ...prev, [g.src]: true }))}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Interactive Paint Color Swatches (updates CarImagesAPI live in 3D Studio) */}
      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-muted mb-2">
            Studio Paint: <b className="text-text">{activeColorObj.name}</b>
          </div>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_COLORS.map((c) => {
              const active = c.slug === colorSlug;
              return (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => {
                    setColorSlug(c.slug);
                    if (mode !== '360') setMode('360');
                  }}
                  className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                    active ? 'border-brand ring-2 ring-brand/30 scale-110' : 'border-line hover:border-text/40'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
