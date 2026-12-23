import React, { useState, useEffect, useRef } from 'react';
import CarLoader from './CarLoader';

/**
 * Returns `count` items from `items`, wrapping cleanly from the start
 * if `count` exceeds `items.length` so infinite scroll always has another batch.
 */
export function repeatSlice(items, count) {
  if (!items || !items.length || count <= 0) return [];
  if (count <= items.length) return items.slice(0, count);
  return Array.from({ length: count }, (_, i) => items[i % items.length]);
}

export function useInfiniteList(
  itemCount,
  { pageSize = 10, resetKey = '', repeatWhenExhausted = false, minVirtualTotal = 60 } = {}
) {
  const initialCount = itemCount > 0 ? Math.min(itemCount, pageSize) : 0;
  const effectiveTotal =
    itemCount <= 0
      ? 0
      : repeatWhenExhausted
      ? Math.max(Math.ceil(itemCount / pageSize) * pageSize + pageSize * 3, minVirtualTotal)
      : itemCount;

  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [sentinelNode, setSentinelNode] = useState(null);

  const isLoadingRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    clearTimeout(timerRef.current);
    isLoadingRef.current = false;
    setVisibleCount(itemCount > 0 ? Math.min(itemCount, pageSize) : 0);
    setIsLoadingMore(false);
  }, [resetKey, pageSize, itemCount]);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const hasMore = visibleCount < effectiveTotal;

  useEffect(() => {
    if (!hasMore || isLoadingMore || !sentinelNode) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingRef.current) {
          isLoadingRef.current = true;
          setIsLoadingMore(true);
          timerRef.current = setTimeout(() => {
            setVisibleCount((prev) => {
              const base = prev === 0 ? Math.min(itemCount, pageSize) : prev;
              return Math.min(effectiveTotal, base + pageSize);
            });
            isLoadingRef.current = false;
            setIsLoadingMore(false);
          }, 900);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(sentinelNode);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, sentinelNode, effectiveTotal, itemCount, pageSize]);

  return {
    visibleCount,
    hasMore,
    isLoadingMore,
    sentinelRef: setSentinelNode,
    totalItems: effectiveTotal,
  };
}

export function InfiniteLoader({ hasMore, isLoadingMore, sentinelRef, shownCount, totalCount }) {
  if (!totalCount) return null;

  return (
    <div ref={sentinelRef} className="py-8 flex flex-col items-center justify-center gap-2 text-center">
      {isLoadingMore ? (
        <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-surface border border-line shadow-sm">
          <CarLoader variant="inline" label="Loading more..." />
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
