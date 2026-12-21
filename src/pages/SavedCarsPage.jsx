import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ArrowRight } from 'lucide-react';
import { MODELS } from '../data/cars';
import { useApp } from '../context/AppContext';
import ShowcaseCarCard from '../components/ShowcaseCarCard';
import { useInfiniteList, InfiniteLoader } from '../components/InfiniteScroll';

export default function SavedCarsPage() {
  const { favs, city } = useApp();

  const savedModels = useMemo(() => MODELS.filter((m) => favs.has(m.id)), [favs]);

  const { visibleCount, hasMore, isLoadingMore, sentinelRef } = useInfiniteList(savedModels.length, {
    pageSize: 10,
    resetKey: String(savedModels.length),
  });

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand">Home</Link>
          <span>›</span>
          <b className="text-text">Saved cars</b>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
          <Bookmark className="w-3.5 h-3.5 fill-brand" /> Shortlist
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
          Saved cars ({savedModels.length})
        </h1>
        <p className="text-sm text-muted mt-1">
          Your shortlisted new cars in {city}. Compare specs or request dealer quotes anytime.
        </p>
      </div>

      {savedModels.length > 0 ? (
        <>
          <div className="space-y-6">
            {savedModels.slice(0, visibleCount).map((m) => (
              <ShowcaseCarCard key={m.id} model={m} />
            ))}
          </div>
          <InfiniteLoader
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            sentinelRef={sentinelRef}
            shownCount={Math.min(visibleCount, savedModels.length)}
            totalCount={savedModels.length}
          />
        </>
      ) : (
        <div className="bg-surface border border-line rounded-3xl p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-text">No saved cars yet</h2>
          <p className="text-sm text-muted mt-1.5 mb-6">
            Tap the save icon on any car to save it here for quick comparison and price checks.
          </p>
          <Link
            to="/new-cars"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition"
          >
            Browse new cars <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
