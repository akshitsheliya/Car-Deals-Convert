import React, { useState, useEffect, useMemo } from 'react';
import {
  Rotate3d, Car, Monitor, Armchair, Wind, Sparkles, LayoutDashboard,
  ChevronLeft, ChevronRight, Maximize2, Loader2
} from 'lucide-react';
import {
  getCarImageUrl,
  EXTERIOR_ANGLES,
  AVAILABLE_COLORS,
  resolveCarApiQuery,
  getFallbackCarImage,
} from '../services/carImagesApi';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';

const TABS = [
  { id: '3d', label: '3D Interactive (360°)', icon: Rotate3d },
  { id: 'exterior', label: 'Exterior (8 Angles)', icon: Car },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'infotainment', label: 'Infotainment', icon: Monitor },
  { id: 'seats', label: 'Seats & Cabin', icon: Armchair },
  { id: 'acAndControls', label: 'AC & Controls', icon: Wind },
  { id: 'highlights', label: 'Highlights & Sunroof', icon: Sparkles },
];

export default function CarMediaGallery({ car }) {
  const { openImageViewer } = useApp();
  const [activeTab, setActiveTab] = useState('exterior');
  const [angleIdx, setAngleIdx] = useState(0);
  const [interiorIdx, setInteriorIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(AVAILABLE_COLORS[0]);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});

  const query = useMemo(() => resolveCarApiQuery(car), [car]);
  const fallbackSrc = useMemo(() => getFallbackCarImage(car), [car]);
  const fullGallery = useMemo(() => getModelGallery(car), [car]);

  useEffect(() => {
    setAngleIdx(0);
    setInteriorIdx(0);
    setSelectedColor(AVAILABLE_COLORS[0]);
    setFailedUrls({});
  }, [car.id]);

  // Re-trigger CarImagesAPI 3D viewer initialization when switching to 3D Interactive tab
  useEffect(() => {
    if (activeTab === '3d' && typeof window !== 'undefined' && window.CarImages?.init) {
      try {
        window.CarImages.init();
      } catch {
        // ignore external script errors
      }
    }
  }, [activeTab, car.id]);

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

  const interiorItems = useMemo(() => {
    const g = car.gallery || {};
    const list = g[activeTab] || [];
    return list.map((item) => ({
      src: item.url,
      title: item.title,
      fallbackSrc,
    }));
  }, [car.gallery, activeTab, fallbackSrc]);

  const activeItems = activeTab === 'exterior' ? exteriorFrames : interiorItems;
  const activeIndex = activeTab === 'exterior' ? angleIdx : interiorIdx;
  const currentItem = activeItems[activeIndex] || activeItems[0];

  const mainSrc = currentItem
    ? failedUrls[currentItem.src]
      ? currentItem.fallbackSrc
      : currentItem.src
    : fallbackSrc;

  useEffect(() => {
    setImgLoaded(false);
  }, [mainSrc, activeTab]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setInteriorIdx(0);
  };

  const handlePrev = () => {
    if (!activeItems.length) return;
    if (activeTab === 'exterior') {
      setAngleIdx((i) => (i - 1 + activeItems.length) % activeItems.length);
    } else {
      setInteriorIdx((i) => (i - 1 + activeItems.length) % activeItems.length);
    }
  };

  const handleNext = () => {
    if (!activeItems.length) return;
    if (activeTab === 'exterior') {
      setAngleIdx((i) => (i + 1) % activeItems.length);
    } else {
      setInteriorIdx((i) => (i + 1) % activeItems.length);
    }
  };

  const handleOpenLightbox = () => {
    openImageViewer(fullGallery, 0, car.full, car);
  };

  return (
    <div className="space-y-4">
      {/* A. Top Category Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const IconComp = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTabChange(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* B. Main Showcase Viewport */}
      {activeTab === '3d' ? (
        <div className="relative rounded-2xl overflow-hidden border border-line bg-[#FAFAFA] h-[360px] sm:h-[440px]">
          <model-viewer
            data-ci-make={query.make}
            data-ci-model={query.model}
            data-ci-year="2023"
            data-ci-backdrop="graphite"
            camera-controls
            auto-rotate
            poster={fallbackSrc}
            style={{ width: '100%', height: '100%', backgroundColor: '#FAFAFA', borderRadius: '1rem' }}
          />
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 text-white text-[11px] font-medium whitespace-nowrap">
            Drag to rotate 360° • Pinch to zoom
          </div>
          <button
            type="button"
            onClick={handleOpenLightbox}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white border border-line hover:border-zinc-900 text-zinc-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Full studio
          </button>
        </div>
      ) : (
        <div className="relative rounded-2xl overflow-hidden border border-line bg-[#FAFAFA] h-[320px] sm:h-[400px] flex items-center justify-center">
          {!imgLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 z-10 pointer-events-none">
              <Loader2 className="w-6 h-6 text-zinc-900 animate-spin" />
            </div>
          )}

          <img
            src={mainSrc}
            alt={currentItem?.name || currentItem?.title || car.full}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              if (currentItem && !failedUrls[currentItem.src]) {
                setFailedUrls((prev) => ({ ...prev, [currentItem.src]: true }));
              }
              setImgLoaded(true);
            }}
            onClick={handleOpenLightbox}
            className={`w-full h-full transition-opacity duration-200 cursor-pointer ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            } ${activeTab === 'exterior' ? 'object-contain p-4' : 'object-cover'}`}
          />

          {/* Live Color Palette Switcher (Exterior) */}
          {activeTab === 'exterior' && (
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
          )}

          {/* Left / Right Arrows */}
          {activeItems.length > 1 && (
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
            {currentItem?.name || currentItem?.title}
            {activeTab === 'exterior' && selectedColor.slug ? ` · ${selectedColor.name}` : ''}
          </div>

          <button
            type="button"
            onClick={handleOpenLightbox}
            className="absolute right-3 bottom-3 px-3 py-1.5 rounded-full bg-white/95 border border-line hover:border-zinc-900 text-zinc-900 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
          </button>
        </div>
      )}

      {/* C. Bottom Thumbnail Strip (CarWale Style) */}
      {activeTab !== '3d' && activeItems.length > 0 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {activeItems.map((item, i) => {
            const thumb = failedUrls[item.thumbSrc || item.src]
              ? item.fallbackSrc
              : item.thumbSrc || item.src;
            const isAct = i === activeIndex;
            return (
              <button
                key={`${item.id || item.src}-${i}`}
                type="button"
                onClick={() => (activeTab === 'exterior' ? setAngleIdx(i) : setInteriorIdx(i))}
                className={`relative w-24 h-16 rounded-lg overflow-hidden shrink-0 bg-zinc-50 border cursor-pointer transition ${
                  isAct ? 'ring-2 ring-zinc-900 border-zinc-900' : 'border-line opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={thumb}
                  alt={item.name || item.title || ''}
                  onError={() => {
                    const key = item.thumbSrc || item.src;
                    if (!failedUrls[key]) setFailedUrls((prev) => ({ ...prev, [key]: true }));
                  }}
                  className={`w-full h-full ${activeTab === 'exterior' ? 'object-contain p-1' : 'object-cover'}`}
                />
                {isAct && (
                  <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-zinc-900/85 text-[10px] font-bold text-white">
                    {activeIndex + 1} / {activeItems.length}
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
