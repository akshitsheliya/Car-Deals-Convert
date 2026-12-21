import React, { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export function useInfiniteList(total, { pageSize = 10, resetKey = '' } = {}) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef(null);

  useEffect(() => {
    setVisibleCount(pageSize);
    setIsLoadingMore(false);
  }, [resetKey, pageSize]);

  const hasMore = visibleCount < total;

  useEffect(() => {
    if (!hasMore || isLoadingMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount((prev) => Math.min(total, prev + pageSize));
            setIsLoadingMore(false);
          }, 350);
        }
      },
      { rootMargin: '160px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, total, pageSize]);

  return { visibleCount, hasMore, isLoadingMore, sentinelRef };
}

export function InfiniteLoader({ hasMore, isLoadingMore, sentinelRef, shownCount, totalCount }) {
  if (!totalCount) return null;

  return (
    <div ref={sentinelRef} className="py-8 flex flex-col items-center justify-center gap-2 text-center">
      {isLoadingMore ? (
        <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-surface border border-line shadow-sm text-xs font-semibold text-text">
          <Loader2 className="w-4 h-4 text-brand animate-spin" />
          <span>Loading more...</span>
        </div>
      ) : hasMore ? (
        <span className="text-xs text-muted">
          Showing {shownCount} of {totalCount} · Scroll down to load more
        </span>
      ) : (
        <span className="text-xs text-muted">
          Showing all {totalCount} {totalCount === 1 ? 'result' : 'results'}
        </span>
      )}
    </div>
  );
}
