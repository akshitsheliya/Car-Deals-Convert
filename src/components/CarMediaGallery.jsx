import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import CarLoader from './CarLoader';
import {
  getCarImageUrl,
  EXTERIOR_ANGLES,
  AVAILABLE_COLORS,
  resolveCarApiQuery,
  getFallbackCarImage,
} from '../services/carImagesApi';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';

export default function CarMediaGallery({ car }) {
  const { openImageViewer } = useApp();
  const [angleIdx, setAngleIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(AVAILABLE_COLORS[0]);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});

  const query = useMemo(() => resolveCarApiQuery(car), [car]);
  const fallbackSrc = useMemo(() => getFallbackCarImage(car), [car]);
  const fullGallery = useMemo(() => getModelGallery(car), [car]);

  useEffect(() => {
    setAngleIdx(0);
    setSelectedColor(AVAILABLE_COLORS[0]);
    setFailedUrls({});
  }, [car.id]);

  const exteriorFrames = useMemo(() => {
    return EXTERIOR_ANGLES.map((ang) => ({
      ...ang,
      src: getCarImageUrl({
        make: query.make,
        model: query.model,
        year: 2023,
        view: ang.view,
        color: selectedColor.slug,
        width: 1200,
      }),
      thumbSrc: getCarImageUrl({
        make: query.make,
        model: query.model,
        year: 2023,
        view: ang.view,
        color: selectedColor.slug,
        width: 360,
      }),
      fallbackSrc,
    }));
  }, [query, selectedColor.slug, fallbackSrc]);

  // Preload 8 exterior angles smoothly
  useEffect(() => {
    exteriorFrames.forEach((f) => {
      const img = new Image();
      img.src = f.src;
    });
  }, [exteriorFrames]);

  const currentItem = exteriorFrames[angleIdx] || exteriorFrames[0];

  const mainSrc = currentItem
    ? failedUrls[currentItem.src]
      ? currentItem.fallbackSrc
      : currentItem.src
    : fallbackSrc;

  useEffect(() => {
    setImgLoaded(false);
  }, [mainSrc]);

  const handlePrev = () => {
    if (!exteriorFrames.length) return;
    setAngleIdx((i) => (i - 1 + exteriorFrames.length) % exteriorFrames.length);
  };

  const handleNext = () => {
    if (!exteriorFrames.length) return;
    setAngleIdx((i) => (i + 1) % exteriorFrames.length);
  };

  const handleOpenLightbox = () => {
    openImageViewer(fullGallery, 0, car.full, car);
  };

  return (
    <div className="space-y-4">
      {/* Main Showcase Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-line bg-[#FAFAFA] h-[320px] sm:h-[400px] flex items-center justify-center">
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 z-10 pointer-events-none">
            <CarLoader size="md" label="Loading exterior view..." />
          </div>
        )}

        <img
          src={mainSrc}
          alt={currentItem?.name || car.full}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            if (currentItem && !failedUrls[currentItem.src]) {
              setFailedUrls((prev) => ({ ...prev, [currentItem.src]: true }));
            }
            setImgLoaded(true);
          }}
          onClick={handleOpenLightbox}
          className={`w-full h-full object-contain p-4 transition-opacity duration-200 cursor-pointer ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Live Color Palette Switcher */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 border border-line">
          {AVAILABLE_COLORS.map((c) => {
            const active = selectedColor.slug === c.slug;
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setSelectedColor(c)}
                className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                  active ? 'ring-2 ring-zinc-900 ring-offset-1 border-zinc-900' : 'border-zinc-300'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>

        {/* Left / Right Arrows */}
        {exteriorFrames.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-line hover:border-zinc-900 text-zinc-900 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-line hover:border-zinc-900 text-zinc-900 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom Overlays */}
        <div className="absolute left-3 bottom-3 px-3 py-1.5 rounded-full bg-zinc-900/85 text-white text-[11px] font-semibold">
          {currentItem?.name}
          {selectedColor.slug ? ` · ${selectedColor.name}` : ''}
        </div>

        <button
          type="button"
          onClick={handleOpenLightbox}
          className="absolute right-3 bottom-3 px-3 py-1.5 rounded-full bg-white/95 border border-line hover:border-zinc-900 text-zinc-900 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
        </button>
      </div>

      {/* Bottom Thumbnail Strip */}
      {exteriorFrames.length > 0 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {exteriorFrames.map((item, i) => {
            const thumb = failedUrls[item.thumbSrc || item.src]
              ? item.fallbackSrc
              : item.thumbSrc || item.src;
            const isAct = i === angleIdx;
            return (
              <button
                key={`${item.id || item.src}-${i}`}
                type="button"
                onClick={() => setAngleIdx(i)}
                className={`relative w-24 h-16 rounded-lg overflow-hidden shrink-0 bg-zinc-50 border cursor-pointer transition ${
                  isAct ? 'ring-2 ring-zinc-900 border-zinc-900' : 'border-line opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={thumb}
                  alt={item.name || ''}
                  onError={() => {
                    const key = item.thumbSrc || item.src;
                    if (!failedUrls[key]) setFailedUrls((prev) => ({ ...prev, [key]: true }));
                  }}
                  className="w-full h-full object-contain p-1"
                />
                {isAct && (
                  <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-zinc-900/85 text-[10px] font-bold text-white">
                    {angleIdx + 1} / {exteriorFrames.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
