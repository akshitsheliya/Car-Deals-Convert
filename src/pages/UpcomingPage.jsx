import React, { useState, useMemo } from 'react';
import { Calendar, Bell, Loader2 } from 'lucide-react';
import { UPCOMING, BODY, getBrand } from '../data/cars';
import { useApp } from '../context/AppContext';
import CarVisual from '../components/CarVisual';
import CustomSelect from '../components/CustomSelect';
import { useInfiniteList, InfiniteLoader } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';

const KIND_LABELS = {
  all: 'All upcoming',
  new: 'All-new models',
  gen: 'New generation',
  facelift: 'Facelifts',
  edition: 'Special editions',
};

export default function UpcomingPage() {
  const { openLead, city } = useApp();
  const [kind, setKind] = useState('all');
  const [fuel, setFuel] = useState('');
  const isFiltering = useFilterLoading(`${kind}-${fuel}`, 300);

  const filtered = useMemo(() => {
    return UPCOMING.filter(
      (u) => (kind === 'all' || u.kind === kind) && (!fuel || u.fuels.includes(fuel))
    );
  }, [kind, fuel]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef } = useInfiniteList(filtered.length, {
    pageSize: 10,
    resetKey: `${kind}-${fuel}`,
  });

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
          <Calendar className="w-3.5 h-3.5" /> Launch calendar
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">Upcoming cars in India</h1>
        <p className="text-sm text-muted mt-1">
          Expected launch dates and indicative starting prices. Set an alert to hear when bookings open in {city}.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(KIND_LABELS).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                kind === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <CustomSelect
          value={fuel}
          onChange={setFuel}
          ariaLabel="Filter by fuel"
          className="w-36"
          buttonClassName="py-2 bg-surface text-xs font-semibold"
          options={[
            { value: '', label: 'All fuels' },
            ...['Petrol', 'CNG', 'Hybrid', 'Electric'].map((f) => ({ value: f, label: f })),
          ]}
        />
      </div>

      {/* Single-column New Launches-style cards */}
      {isFiltering ? (
        <div className="bg-surface border border-line rounded-3xl p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-brand animate-spin" />
          <span className="text-xs font-semibold text-muted">Loading upcoming cars...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.slice(0, visibleCount).map((u) => {
            const brand = getBrand(u.b);
            return (
              <article
                key={u.name}
                className="bg-surface border border-line hover:border-brand/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors"
              >
              <div
                className="lg:col-span-5 relative h-60 lg:h-auto min-h-[220px] flex items-center justify-center p-6 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at center, color-mix(in srgb, ${u.color} 15%, var(--surface-2)), var(--surface-2))`,
                }}
              >
                <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-ink/85 text-white text-xs font-bold">
                  Expected: {u.date}
                </span>
                <span className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-surface border border-line text-[11px] font-semibold text-text">
                  {KIND_LABELS[u.kind] || u.kind}
                </span>
                <CarVisual
                  upcomingName={u.name}
                  model={{ shape: u.shape, color: u.color, full: u.name }}
                  imgClassName="max-h-52 w-auto object-contain rounded-xl"
                />
              </div>

              <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">
                    {brand?.name} · {BODY[u.body]}
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
                    <h2 className="text-2xl font-extrabold text-text">{u.name}</h2>
                    <div className="text-lg font-extrabold text-brand">{u.price}</div>
                  </div>
                  <p className="text-sm text-muted mt-2 leading-relaxed">{u.note}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
                  <div className="flex flex-wrap gap-1.5">
                    {u.fuels.map((f) => (
                      <span
                        key={f}
                        className="px-3 py-1 rounded-full bg-surface-2 border border-line text-xs font-semibold text-text"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openLead(`${u.name} launch alert`, `We'll notify you when ${u.name} bookings open in ${city}.`)}
                    className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" /> Alert me on launch
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        </div>
      )}

      <InfiniteLoader
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        sentinelRef={sentinelRef}
        shownCount={Math.min(visibleCount, filtered.length)}
        totalCount={filtered.length}
      />
    </div>
  );
}
