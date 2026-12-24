import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, X, Check, Minus, RefreshCw, Search, Trophy, Shield, Gauge, Fuel, MapPin } from 'lucide-react';
import { BRANDS, MODELS, getModel, getVariant } from '../data/cars';
import { getModelGallery } from '../data/media';
import { useApp, MAX_COMPARE } from '../context/AppContext';
import { specGroups, analyseModel } from '../utils/specs';
import { price, lakh, onRoadPrice } from '../utils/format';
import { useLockBodyScroll } from '../utils/useLockBodyScroll';
import CarVisual from '../components/CarVisual';
import { TYPO } from '../styles/typography';

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { city, setCityModalOpen, compare, setCompare, openImageViewer } = useApp();

  const initialIds = useMemo(() => {
    const fromQs = (searchParams.get('v') || '')
      .split(',')
      .map((s) => decodeURIComponent(s).trim())
      .filter((id) => Boolean(getVariant(id)));
    if (fromQs.length) return [...new Set(fromQs)].slice(0, MAX_COMPARE);
    if (compare.length >= 2) return [...compare];
    return ['dzire--lxi', 'dzire--vxi'];
  }, []);

  const [ids, setIds] = useState(initialIds);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [hiDiff, setHiDiff] = useState(true);
  const [pickerIdx, setPickerIdx] = useState(null); // null = closed, -1 = add, >=0 = replace
  const [stickyVisible, setStickyVisible] = useState(false);
  const compareHeaderRef = useRef(null);

  const variants = useMemo(() => ids.map(getVariant).filter(Boolean), [ids]);

  useEffect(() => {
    const el = compareHeaderRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 140);
      },
      { threshold: 0, rootMargin: '-120px 0px 0px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [variants.length]);

  useEffect(() => {
    setCompare(ids);
    setSearchParams(ids.length ? { v: ids.join(',') } : {}, { replace: true });
  }, [ids]);
  const allGroups = useMemo(() => {
    return variants.map((v) => {
      const groups = specGroups(v);
      const orp = onRoadPrice(v.price, v.model.isEV);
      const overview = groups[0];
      if (overview) {
        overview.rows = [
          overview.rows[0],
          { label: `On-road price (${city})`, text: `₹ ${lakh(orp)} Lakh`, num: orp, better: 'low' },
          ...overview.rows.slice(1),
        ];
      }
      return groups;
    });
  }, [variants, city]);

  const groupKeys = allGroups[0] || [];

  // Quick verdict highlights across compared cars
  const verdict = useMemo(() => {
    if (variants.length < 2) return null;
    const cheapest = [...variants].sort((a, b) => a.price - b.price)[0];
    const powerful = [...variants].sort((a, b) => b.engine.bhp - a.engine.bhp)[0];
    const efficient = [...variants].sort((a, b) => (b.mileage || 0) - (a.mileage || 0))[0];
    const safest = [...variants].sort((a, b) => (b.model.ncap || 0) - (a.model.ncap || 0))[0];
    return { cheapest, powerful, efficient, safest };
  }, [variants]);

  const removeCar = (idx) => {
    if (ids.length <= 1) return;
    setIds((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={TYPO.pageTitle}>
            {variants.length > 0 ? (
              variants.map((v, i) => (
                <React.Fragment key={v.id}>
                  {i > 0 && <span className="text-muted font-normal mx-2 text-lg">vs</span>}
                  <span>
                    {v.model.name} {v.name}
                  </span>
                </React.Fragment>
              ))
            ) : (
              'Compare cars'
            )}
          </h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted">
            <span>
              {variants.length >= 2
                ? `Comparing price (on-road in ${city}), specs and features side by side.`
                : 'Add at least one more car to start comparing.'}
            </span>
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs bg-amber-500/25 border border-amber-500/50 inline-block" /> Different
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-xs bg-accent/25 border border-accent/50 inline-block" /> Best value
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCityModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface text-xs font-semibold hover:bg-surface-2 cursor-pointer self-start"
        >
          <MapPin className="w-3.5 h-3.5 text-brand" /> On-road prices: {city}
        </button>
      </div>

      {/* Quick Verdict Summary */}
      {verdict && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="bg-surface border border-line rounded-2xl p-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-accent">
              <Trophy className="w-3.5 h-3.5" /> Most affordable
            </span>
            <div className="text-sm font-extrabold text-text mt-1 leading-snug">
              {verdict.cheapest.model.name} {verdict.cheapest.name}
            </div>
            <div className="text-xs text-muted mt-0.5">{price(verdict.cheapest.price)} ex-showroom</div>
          </div>
          <div className="bg-surface border border-line rounded-2xl p-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-brand">
              <Gauge className="w-3.5 h-3.5" /> Most powerful
            </span>
            <div className="text-sm font-extrabold text-text mt-1 leading-snug">
              {verdict.powerful.model.name} {verdict.powerful.name}
            </div>
            <div className="text-xs text-muted mt-0.5">{verdict.powerful.engine.bhp} bhp · {verdict.powerful.engine.nm} Nm</div>
          </div>
          <div className="bg-surface border border-line rounded-2xl p-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Fuel className="w-3.5 h-3.5" /> Best efficiency
            </span>
            <div className="text-sm font-extrabold text-text mt-1 leading-snug">
              {verdict.efficient.model.name} {verdict.efficient.name}
            </div>
            <div className="text-xs text-muted mt-0.5">{verdict.efficient.mileageText}</div>
          </div>
          <div className="bg-surface border border-line rounded-2xl p-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-accent">
              <Shield className="w-3.5 h-3.5" /> Top safety
            </span>
            <div className="text-sm font-extrabold text-text mt-1 leading-snug">
              {verdict.safest.model.name} {verdict.safest.name}
            </div>
            <div className="text-xs text-muted mt-0.5">
              {verdict.safest.model.ncap ? `${verdict.safest.model.ncap}-star NCAP` : 'Not tested'}
            </div>
          </div>
        </div>
      )}

      {/* Section quick-jump pills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {groupKeys.map((g) => (
          <a
            key={g.key}
            href={`#cmp-${g.key}`}
            className="px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-semibold text-muted hover:text-text hover:border-white/25 transition"
          >
            {g.title}
          </a>
        ))}
      </div>

      {/* Mobile toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 lg:hidden">
        <div className="flex flex-wrap gap-4 text-xs font-medium">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="accent-brand" />
            Hide common features
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={hiDiff} onChange={(e) => setHiDiff(e.target.checked)} className="accent-brand" />
            Highlight differences
          </label>
        </div>
        {ids.length < MAX_COMPARE && (
          <button
            type="button"
            onClick={() => setPickerIdx(-1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add car
          </button>
        )}
      </div>

      {/* Sticky Scrolled Header showing compared cars with small thumbnail */}
      {stickyVisible && variants.length > 0 && (
        <div className="fixed top-[68px] inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-b border-line shadow-sm">
          <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3 overflow-x-auto">
            <div className="hidden lg:flex flex-col gap-1.5 w-44 shrink-0 text-[11px] font-medium text-text">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDiff}
                  onChange={(e) => setOnlyDiff(e.target.checked)}
                  className="accent-brand rounded"
                />
                Hide common
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hiDiff}
                  onChange={(e) => setHiDiff(e.target.checked)}
                  className="accent-brand rounded"
                />
                Highlight diff
              </label>
            </div>

            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              {variants.map((v, i) => {
                const orp = onRoadPrice(v.price, v.model.isEV);
                return (
                  <div
                    key={`sticky-${v.id}`}
                    className="flex-1 min-w-[175px] flex items-center gap-2.5 p-2 rounded-xl bg-surface-2/70 border border-line relative"
                  >
                    <div className="w-14 h-10 rounded-lg bg-surface overflow-hidden shrink-0 flex items-center justify-center border border-line/60">
                      <CarVisual model={v.model} useCutout imgClassName="w-full h-full object-contain p-0.5" />
                    </div>
                    <div className="min-w-0 flex-1 pr-4">
                      <Link
                        to={`/model/${v.model.id}`}
                        className="text-xs font-extrabold text-text hover:text-brand truncate block"
                      >
                        {v.model.name}
                      </Link>
                      <div className="text-[11px] text-muted truncate">{v.name}</div>
                      <div className="text-[11px] font-bold text-brand">₹ {lakh(orp)} L</div>
                    </div>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCar(i)}
                        aria-label={`Remove ${v.model.name} ${v.name}`}
                        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-surface hover:bg-brand hover:text-white text-muted flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              {variants.length < MAX_COMPARE && (
                <button
                  type="button"
                  onClick={() => setPickerIdx(-1)}
                  className="shrink-0 h-14 px-3.5 rounded-xl border border-dashed border-line hover:border-brand text-xs font-semibold text-muted hover:text-brand inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" /> Select Car
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Comparison Table */}
      <div className="bg-surface border border-line rounded-2xl overflow-x-auto">
        <table className="w-full border-collapse min-w-[620px]">
          <thead ref={compareHeaderRef}>
            <tr className="border-b border-line align-top">
              <th className="w-44 p-4 text-left bg-surface-2/40 align-bottom">
                <div className="space-y-2.5 text-xs font-medium text-text">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyDiff}
                      onChange={(e) => setOnlyDiff(e.target.checked)}
                      className="accent-brand rounded"
                    />
                    Hide common features
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hiDiff}
                      onChange={(e) => setHiDiff(e.target.checked)}
                      className="accent-brand rounded"
                    />
                    Highlight differences
                  </label>
                </div>
              </th>

              {variants.map((v, i) => {
                const orp = onRoadPrice(v.price, v.model.isEV);
                const score10 = analyseModel(v.model).expert10;
                return (
                  <th key={v.id} className="p-3.5 sm:p-4 text-left border-l border-line relative min-w-[185px]">
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCar(i)}
                        aria-label={`Remove ${v.model.name} ${v.name}`}
                        className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-black/60 hover:bg-brand text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <div
                      onClick={() => openImageViewer(getModelGallery(v.model), 0, v.model.full, v.model)}
                      className="h-32 rounded-xl bg-white border border-line/60 overflow-hidden flex items-center justify-center mb-3 p-2 cursor-pointer"
                    >
                      <CarVisual
                        model={v.model}
                        useCutout
                        imgClassName="max-h-28 w-auto object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-muted uppercase tracking-wider">{v.model.brandName}</span>
                      <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[10px] font-semibold">
                        {score10}/10
                      </span>
                    </div>
                    <Link to={`/model/${v.model.id}`} className="text-sm font-semibold text-text hover:text-brand block mt-0.5">
                      {v.model.name}
                    </Link>
                    <div className="text-xs text-muted mb-2.5 leading-snug">{v.name}</div>

                    {/* Direct On-Road Price without nested box clutter */}
                    <div className="pb-2.5 mb-2.5 border-b border-line/80">
                      <div className="text-[10px] uppercase tracking-wider text-muted">On-road in {city}</div>
                      <div className="text-base font-bold text-text">₹ {lakh(orp)} Lakh</div>
                      <div className="text-[11px] text-muted">Ex-showroom {price(v.price)}</div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPickerIdx(i)}
                        className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-line hover:border-brand hover:text-brand text-xs font-medium text-text cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3 shrink-0" /> Change
                      </button>
                      <Link
                        to={`/emi?v=${v.id}`}
                        className="px-3 py-1.5 rounded-lg border border-line hover:border-brand text-xs font-medium text-text whitespace-nowrap shrink-0 transition-colors"
                      >
                        EMI
                      </Link>
                    </div>
                  </th>
                );
              })}

              {variants.length < MAX_COMPARE && (
                <th className="p-4 border-l border-line align-middle text-center min-w-[170px]">
                  <button
                    type="button"
                    onClick={() => setPickerIdx(-1)}
                    className="w-full h-48 rounded-2xl border-2 border-dashed border-line hover:border-brand flex flex-col items-center justify-center gap-2 text-muted hover:text-brand transition cursor-pointer"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-xs font-bold">Add a car</span>
                  </button>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {groupKeys.map((g, gi) => {
              const labels = [];
              allGroups.forEach((gs) => {
                gs[gi]?.rows.forEach((r) => {
                  if (!labels.includes(r.label)) labels.push(r.label);
                });
              });

              const visibleRows = labels
                .map((label) => {
                  const cells = allGroups.map((gs) => gs[gi]?.rows.find((r) => r.label === label) || { label, text: '—' });
                  const texts = cells.map((c) => c.text);
                  const allSame = texts.every((t) => t === texts[0]);
                  if (onlyDiff && allSame && variants.length > 1) return null;

                  let bestVal = null;
                  const nums = cells.map((c) => c.num).filter((n) => typeof n === 'number' && !Number.isNaN(n));
                  const better = cells.find((c) => c.better)?.better;
                  if (better && nums.length > 1 && new Set(nums).size > 1) {
                    bestVal = better === 'high' ? Math.max(...nums) : Math.min(...nums);
                  }

                  return { label, cells, allSame, bestVal };
                })
                .filter(Boolean);

              if (!visibleRows.length) return null;

              return (
                <React.Fragment key={g.key}>
                  <tr id={`cmp-${g.key}`} className="bg-surface-2/70 border-y border-line scroll-mt-24">
                    <th
                      colSpan={variants.length + (variants.length < MAX_COMPARE ? 2 : 1)}
                      className="px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider text-text"
                    >
                      {g.title}
                    </th>
                  </tr>
                  {visibleRows.map((row) => (
                    <tr
                      key={`${g.key}-${row.label}`}
                      className={`border-b border-line/60 text-xs ${
                        hiDiff && !row.allSame && variants.length > 1 ? 'bg-amber-500/5' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-muted bg-surface-2/20">{row.label}</td>
                      {row.cells.map((cell, ci) => {
                        const isBest = row.bestVal !== null && cell.num === row.bestVal;
                        return (
                          <td
                            key={ci}
                            className={`px-4 py-3 border-l border-line/60 font-medium ${
                              isBest ? 'bg-accent-soft/60 text-accent font-bold' : 'text-text'
                            }`}
                          >
                            {cell.flag === 'yes' && cell.text === 'Yes' ? (
                              <span className="inline-flex items-center gap-1 text-accent font-semibold">
                                <Check className="w-3.5 h-3.5" /> Yes
                              </span>
                            ) : cell.flag === 'no' ? (
                              <span className="inline-flex items-center gap-1 text-muted">
                                <Minus className="w-3.5 h-3.5" /> —
                              </span>
                            ) : (
                              cell.text
                            )}
                          </td>
                        );
                      })}
                      {variants.length < MAX_COMPARE && <td className="border-l border-line/60" />}
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {pickerIdx !== null && (
        <CarPickerModal
          currentId={pickerIdx >= 0 ? ids[pickerIdx] : null}
          existingIds={ids}
          onClose={() => setPickerIdx(null)}
          onSelect={(newId) => {
            if (pickerIdx >= 0) {
              setIds((prev) => prev.map((id, i) => (i === pickerIdx ? newId : id)));
            } else {
              setIds((prev) => [...prev, newId].slice(0, MAX_COMPARE));
            }
            setPickerIdx(null);
          }}
        />
      )}
    </div>
  );
}

function CarPickerModal({ currentId, existingIds, onClose, onSelect }) {
  useLockBodyScroll(true);
  const activeBrands = useMemo(() => BRANDS.filter((b) => MODELS.some((m) => m.brand === b.slug)), []);
  const currentVar = currentId ? getVariant(currentId) : null;

  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState(currentVar ? currentVar.model.brand : activeBrands[0].slug);
  const modelsForView = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) return MODELS.filter((m) => m.full.toLowerCase().includes(q));
    return MODELS.filter((m) => m.brand === brand);
  }, [brand, search]);

  const [modelId, setModelId] = useState(currentVar ? currentVar.model.id : modelsForView[0]?.id || '');
  const selectedModel = useMemo(() => getModel(modelId) || modelsForView[0], [modelId, modelsForView]);
  const [variantId, setVariantId] = useState(
    currentVar
      ? currentVar.id
      : selectedModel?.variants.find((v) => !existingIds.includes(v.id))?.id || selectedModel?.variants[0]?.id || ''
  );

  const handleBrandSelect = (bSlug) => {
    setSearch('');
    setBrand(bSlug);
    const ms = MODELS.filter((m) => m.brand === bSlug);
    const firstM = ms[0];
    setModelId(firstM?.id || '');
    const firstV = firstM?.variants.find((v) => !existingIds.includes(v.id)) || firstM?.variants[0];
    setVariantId(firstV?.id || '');
  };

  const handleModelSelect = (m) => {
    setModelId(m.id);
    const firstV = m.variants.find((v) => !existingIds.includes(v.id)) || m.variants[0];
    setVariantId(firstV?.id || '');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-line rounded-2xl w-full max-w-4xl max-h-[86vh] flex flex-col shadow-2xl overflow-hidden overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-4 bg-white">
          <div>
            <h3 className={TYPO.cardTitle}>
              {currentId ? 'Change car in comparison' : 'Add a car to compare'}
            </h3>
            <p className="text-xs text-muted mt-0.5">Search any car or pick a brand, model and variant.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full border border-line hover:border-brand text-muted hover:text-text flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Wrapped Brand Filter Bar (Zero Horizontal Scrollbar) */}
        <div className="px-6 py-4 border-b border-line space-y-3 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search car or brand (e.g. Creta, Nexon, Dzire)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-line text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand"
            />
          </div>

          {!search.trim() && (
            <div className="flex flex-wrap gap-1.5">
              {activeBrands.map((b) => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={() => handleBrandSelect(b.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    brand === b.slug
                      ? 'bg-brand text-white border-brand font-semibold'
                      : 'bg-white border-line text-muted hover:border-brand/50 hover:text-text'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Single Main Custom-Scrolled Body (No inner nested scrollbars) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left: Models List */}
            <div className="md:col-span-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2.5">
                Models ({modelsForView.length})
              </div>
              <div className="space-y-2">
                {modelsForView.map((m) => {
                  const active = selectedModel?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleModelSelect(m)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-brand-soft/60 border-brand'
                          : 'bg-white border-line hover:border-brand/50'
                      }`}
                    >
                      <div className="w-16 h-11 rounded-lg bg-white flex items-center justify-center shrink-0 overflow-hidden p-1">
                        <CarVisual model={m} useCutout imgClassName="max-h-9 w-auto object-contain" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-semibold text-text leading-snug">{m.full}</div>
                        <div className="text-[11px] text-muted">{price(m.min)} onwards</div>
                      </div>
                    </button>
                  );
                })}
                {!modelsForView.length && <p className="text-xs text-muted py-4">No matching models.</p>}
              </div>
            </div>

            {/* Right: Variants List */}
            <div className="md:col-span-7 md:border-l md:border-line md:pl-6">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2.5">
                Variants {selectedModel ? `· ${selectedModel.full} (${selectedModel.variants.length})` : ''}
              </div>
              <div className="space-y-2">
                {selectedModel?.variants.map((v) => {
                  const used = existingIds.includes(v.id);
                  const active = variantId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={used}
                      onClick={() => setVariantId(v.id)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-brand-soft/60 border-brand'
                          : 'bg-white border-line hover:border-brand/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-semibold text-text leading-snug">{v.name}</div>
                        <div className="text-[11px] text-muted mt-0.5">
                          {v.fuel} · {v.transName} · {v.engine.bhp} bhp · {v.mileageText}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs sm:text-[13px] font-bold text-brand">{price(v.price)}</div>
                        {used && <div className="text-[10px] text-muted">Added</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-line bg-white flex items-center justify-between gap-4">
          <div className="text-xs text-muted truncate">
            {selectedModel && variantId ? (
              <>
                Selected: <b className="text-text font-semibold">{selectedModel.full} · {getVariant(variantId)?.name}</b>
              </>
            ) : (
              'Select a variant to continue'
            )}
          </div>
          <button
            type="button"
            disabled={!variantId || existingIds.includes(variantId)}
            onClick={() => onSelect(variantId)}
            className={`${TYPO.btnPrimary} disabled:opacity-50 px-5 py-2.5 shrink-0`}
          >
            {currentId ? 'Update comparison' : 'Add to comparison'}
          </button>
        </div>
      </div>
    </div>
  );
}
