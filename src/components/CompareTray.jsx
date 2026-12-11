import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, ArrowRight, GitCompare } from 'lucide-react';
import { useApp, MAX_COMPARE } from '../context/AppContext';
import { getVariant } from '../data/cars';

export default function CompareTray() {
  const { compare, setCompare } = useApp();
  const { pathname } = useLocation();

  if (!compare.length || pathname === '/compare') return null;

  const compareUrl = `/compare?v=${compare.map(encodeURIComponent).join(',')}`;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl bg-surface border border-line rounded-2xl shadow-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted mr-1">
          <GitCompare className="w-4 h-4 text-brand" />
          Compare ({compare.length}/{MAX_COMPARE})
        </span>
        {compare.map((id) => {
          const v = getVariant(id);
          if (!v) return null;
          return (
            <span
              key={id}
              className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-surface-2 border border-line text-xs font-semibold text-text"
            >
              {v.model.name} {v.name}
              <button
                type="button"
                onClick={() => setCompare(compare.filter((x) => x !== id))}
                aria-label={`Remove ${v.model.name} ${v.name}`}
                className="p-0.5 rounded-full hover:bg-line text-muted hover:text-text cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          );
        })}
        {compare.length < MAX_COMPARE && (
          <span className="text-xs text-muted">Add {MAX_COMPARE - compare.length} more</span>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onClick={() => setCompare([])}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-muted hover:text-text hover:bg-surface-2 cursor-pointer"
        >
          Clear
        </button>
        <Link
          to={compareUrl}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
        >
          Compare now <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
