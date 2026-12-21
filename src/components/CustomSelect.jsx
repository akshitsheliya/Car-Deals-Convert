import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options = [],
  groups = null,
  placeholder = 'Select...',
  disabled = false,
  searchable = false,
  className = '',
  buttonClassName = '',
  menuClassName = '',
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const flatOptions = useMemo(() => {
    if (groups) return groups.flatMap((g) => g.options);
    return options;
  }, [options, groups]);

  const selected = flatOptions.find((o) => String(o.value) === String(value));
  const displayLabel = selected ? selected.label : placeholder;

  const q = query.trim().toLowerCase();

  const filteredOptions = useMemo(() => {
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, q]);

  const filteredGroups = useMemo(() => {
    if (!groups) return null;
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        options: g.options.filter(
          (o) => o.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.options.length > 0);
  }, [groups, q]);

  const handleSelect = (val) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-2 border text-left text-sm font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          open
            ? 'border-brand ring-2 ring-brand/15 text-text'
            : 'border-line hover:border-text/25 text-text'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selected?.icon && <span className="shrink-0 flex items-center">{selected.icon}</span>}
          <span className={`truncate ${selected ? 'text-text' : 'text-muted'}`}>{displayLabel}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-brand' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute left-0 right-0 mt-1.5 z-50 min-w-[210px] bg-surface border border-line rounded-2xl shadow-lg overflow-hidden ${menuClassName}`}
        >
          {searchable && (
            <div className="p-2 border-b border-line bg-surface-2/40">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..."
                  autoFocus
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-text focus:outline-none focus:border-brand"
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filteredGroups ? (
              filteredGroups.length > 0 ? (
                filteredGroups.map((g) => (
                  <div key={g.label} className="pt-1 first:pt-0">
                    {g.label && (
                      <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                        {g.label}
                      </div>
                    )}
                    {g.options.map((opt) => {
                      const active = String(opt.value) === String(value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleSelect(opt.value)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left transition cursor-pointer ${
                            active
                              ? 'bg-brand-soft text-brand font-semibold'
                              : 'text-text hover:bg-surface-2'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            {opt.icon && <span className="shrink-0 flex items-center">{opt.icon}</span>}
                            <span className="truncate">{opt.label}</span>
                          </span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0 text-brand" />}
                        </button>
                      );
                    })}
                  </div>
                ))
              ) : (
                <div className="px-3 py-4 text-xs text-muted text-center">No matches found</div>
              )
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const active = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-left transition cursor-pointer ${
                      active
                        ? 'bg-brand-soft text-brand font-semibold'
                        : 'text-text hover:bg-surface-2'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {opt.icon && <span className="shrink-0 flex items-center">{opt.icon}</span>}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0 text-brand" />}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-4 text-xs text-muted text-center">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
