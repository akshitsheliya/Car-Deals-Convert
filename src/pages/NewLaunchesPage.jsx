import React, { useState, useMemo } from 'react';
import CarLoader from '../components/CarLoader';
import { MODELS, getModel } from '../data/cars';
import { ROLLS_SLIDES } from '../data/media';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import ShowcaseBanner from '../components/ShowcaseBanner';
import { SectionHeader } from '../components/SectionHeader';

const BATCH_SIZE = 4;

const TAGLINE = {
  dzire: 'The all-new Dzire. Safer, smarter, still frugal.',
  xuv3xo: 'Mahindra’s compact SUV, reworked inside and out.',
  victoris: 'Maruti’s new mid-size SUV with petrol, CNG and strong-hybrid power.',
  be6: 'Mahindra’s sporty, born-electric SUV.',
  'e-vitara': 'Maruti Suzuki’s first electric SUV.',
};

const half = (x) => {
  const s = String(x);
  return s.endsWith('.0') ? s.slice(0, -2) : s;
};
const expectedPrice = (m) =>
  `₹ ${half((Math.floor(m.min * 2) / 2).toFixed(1))} – ${half((Math.ceil(m.max * 2) / 2).toFixed(1))} Lakh`;

const ROLLS_BATCHES = (() => {
  const batches = [];
  for (let i = 0; i < ROLLS_SLIDES.length; i += BATCH_SIZE) {
    const chunk = ROLLS_SLIDES.slice(i, i + BATCH_SIZE);
    const slides =
      chunk.length < BATCH_SIZE && ROLLS_SLIDES.length >= BATCH_SIZE
        ? ROLLS_SLIDES.slice(ROLLS_SLIDES.length - BATCH_SIZE)
        : chunk;
    batches.push({ id: `rolls-batch-${batches.length + 1}`, slides });
  }
  return batches;
})();

export default function NewLaunchesPage() {
  const [tab, setTab] = useState('all');
  const isFiltering = useFilterLoading(tab, 300);

  const launched = useMemo(() => {
    const ids = [...new Set([...MODELS.filter((m) => m.tag === 'New').map((m) => m.id), 'dzire'])];
    return ids.map(getModel).filter(Boolean).sort((a, b) => b.reviews - a.reviews);
  }, []);

  const filtered = useMemo(() => {
    if (tab === 'all') return launched;
    if (tab === 'ev') return launched.filter((m) => m.isEV);
    return launched.filter((m) => m.body === tab);
  }, [launched, tab]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(filtered.length, {
    pageSize: 10,
    resetKey: tab,
    repeatWhenExhausted: true,
  });

  const shownLaunches = useMemo(() => repeatSlice(filtered, visibleCount), [filtered, visibleCount]);

  const scrollToLaunchList = () => {
    const el = document.getElementById('launched-cars');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Full-Width Bespoke Rolls-Royce Banner (rotating batches of 4, fast 3.2s transitions) */}
      <ShowcaseBanner
        batches={ROLLS_BATCHES}
        allSlides={ROLLS_SLIDES}
        ariaLabel="Rolls-Royce Bespoke New Launches Showcase"
        headingLevel="h1"
        galleryCategory="Bespoke Showcase"
        showPauseButton
        showSetLabel
        intervalMs={3200}
        getSlideMeta={() => ({
          priceLabel: 'Ex-Showroom',
          primaryText: 'Explore Launch Lineup',
          primaryOnClick: scrollToLaunchList,
          secondaryText: 'Calculate EMI',
          secondaryLink: '/emi',
        })}
      />

      {/* Launch List */}
      <section id="launched-cars" className="max-w-[1060px] mx-auto px-4 sm:px-6 py-10">
        <SectionHeader
          title="Recently launched in India"
          description="*Indicative expected & on-road ranges shown; explore each model for full variant breakup."
          className="mb-6"
          right={
            <div className="flex flex-wrap gap-1.5">
              {[
                ['all', 'All'],
                ['suv', 'SUV'],
                ['sedan', 'Sedan'],
                ['ev', 'Electric'],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTab(k)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    tab === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          }
        />

        {isFiltering ? (
          <div className="bg-surface border border-line rounded-3xl p-12 flex items-center justify-center">
            <CarLoader size="lg" label="Loading launches..." />
          </div>
        ) : (
          <div className="space-y-6">
            {shownLaunches.map((m, idx) => (
              <ShowcaseCarCard
                key={`${m.id}-${idx}`}
                model={m}
                badgeText="Just launched"
                priceText={expectedPrice(m)}
                subtitle={TAGLINE[m.id] || `The new ${m.full}.`}
              />
            ))}
          </div>
        )}

        <InfiniteLoader
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          sentinelRef={sentinelRef}
          shownCount={shownLaunches.length}
          totalCount={totalItems}
        />
      </section>
    </div>
  );
}
