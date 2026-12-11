import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, X, Check, Minus, RefreshCw } from 'lucide-react';
import { BRANDS, MODELS, getModel, getVariant } from '../data/cars';
import { useApp, MAX_COMPARE } from '../context/AppContext';
import { specGroups } from '../utils/specs';
import { price } from '../utils/format';
import CarVisual from '../components/CarVisual';

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { compare, setCompare, openLead } = useApp();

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

  useEffect(() => {
    setCompare(ids);
    setSearchParams(ids.length ? { v: ids.join(',') } : {}, { replace: true });
  }, [ids]);

  const variants = useMemo(() => ids.map(getVariant).filter(Boolean), [ids]);
  const allGroups = useMemo(() => variants.map((v) => specGroups(v)), [variants]);

  const groupKeys = allGroups[0] || [];

  const removeCar = (idx) => {
    if (ids.length <= 1) return;
    setIds((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand">Home</Link>
          <span>›</span>
          <b className="text-text">Compare cars</b>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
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
              ? 'Side-by-side comparison of price, specs and features.'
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

      {/* Comparison Table */}
      <div className="bg-surface border border-line rounded-2xl overflow-x-auto">
        <table className="w-full border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-line align-top">
              <th className="w-52 p-4 text-left bg-surface-2/40 align-bottom">
                <div className="space-y-2 text-xs font-medium text-text">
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

              {variants.map((v, i) => (
                <th key={v.id} className="p-4 text-left border-l border-line relative min-w-[200px]">
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCar(i)}
                      aria-label={`Remove ${v.model.name} ${v.name}`}
                      className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-surface-2 hover:bg-line flex items-center justify-center text-muted hover:text-text cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <Link
                    to={`/model/${v.model.id}`}
                    className="block h-28 rounded-xl bg-surface-2 overflow-hidden flex items-center justify-center mb-3"
                  >
                    <CarVisual model={v.model} imgClassName="w-full h-full object-cover" />
                  </Link>
                  <div className="text-[11px] font-semibold text-muted uppercase">{v.model.brandName}</div>
                  <Link to={`/model/${v.model.id}`} className="text-sm font-extrabold text-text hover:text-brand block">
                    {v.model.name}
                  </Link>
                  <div className="text-xs font-medium text-muted mb-2">{v.name}</div>
                  <div className="text-base font-extrabold text-brand mb-3">{price(v.price)}</div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPickerIdx(i)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line hover:bg-surface-2 text-[11px] font-semibold text-text cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Change
                    </button>
                    <button
                      type="button"
                      onClick={() => openLead(`${v.model.full} ${v.name}`)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Get price
                    </button>
                  </div>
                </th>
              ))}

              {variants.length < MAX_COMPARE && (
                <th className="p-4 border-l border-line align-middle text-center min-w-[160px]">
                  <button
                    type="button"
                    onClick={() => setPickerIdx(-1)}
                    className="w-full h-44 rounded-2xl border-2 border-dashed border-line hover:border-brand flex flex-col items-center justify-center gap-2 text-muted hover:text-brand transition cursor-pointer"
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
              // Gather union of row labels in this group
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

                  // Best value calculation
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
                  <tr className="bg-surface-2/70 border-y border-line">
                    <th colSpan={variants.length + (variants.length < MAX_COMPARE ? 2 : 1)} className="px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider text-text">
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
  const activeBrands = useMemo(() => BRANDS.filter((b) => MODELS.some((m) => m.brand === b.slug)), []);
  const currentVar = currentId ? getVariant(currentId) : null;

  const [brand, setBrand] = useState(currentVar ? currentVar.model.brand : activeBrands[0].slug);
  const modelsForBrand = useMemo(() => MODELS.filter((m) => m.brand === brand), [brand]);
  const [modelId, setModelId] = useState(currentVar ? currentVar.model.id : modelsForBrand[0]?.id || '');
  const selectedModel = useMemo(() => getModel(modelId) || modelsForBrand[0], [modelId, modelsForBrand]);
  const [variantId, setVariantId] = useState(
    currentVar ? currentVar.id : selectedModel?.variants.find((v) => !existingIds.includes(v.id))?.id || selectedModel?.variants[0]?.id || ''
  );

  const handleBrandChange = (bSlug) => {
    setBrand(bSlug);
    const ms = MODELS.filter((m) => m.brand === bSlug);
    const firstM = ms[0];
    setModelId(firstM?.id || '');
    const firstV = firstM?.variants.find((v) => !existingIds.includes(v.id)) || firstM?.variants[0];
    setVariantId(firstV?.id || '');
  };

  const handleModelChange = (mId) => {
    setModelId(mId);
    const m = getModel(mId);
    const firstV = m?.variants.find((v) => !existingIds.includes(v.id)) || m?.variants[0];
    setVariantId(firstV?.id || '');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface border border-line rounded-2xl w-full max-w-md p-6 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-2 text-muted cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-text">{currentId ? 'Change car' : 'Add a car to compare'}</h3>
        <p className="text-xs text-muted mt-1">Choose a brand, model and variant.</p>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Brand</label>
            <select
              value={brand}
              onChange={(e) => handleBrandChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            >
              {activeBrands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Model</label>
            <select
              value={selectedModel?.id || ''}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            >
              {modelsForBrand.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Variant</label>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            >
              {selectedModel?.variants.map((v) => {
                const used = existingIds.includes(v.id);
                return (
                  <option key={v.id} value={v.id} disabled={used}>
                    {v.name} · {price(v.price)} {used ? '(already added)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="button"
            disabled={!variantId || existingIds.includes(variantId)}
            onClick={() => onSelect(variantId)}
            className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-dark disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {currentId ? 'Update comparison' : 'Add to comparison'}
          </button>
        </div>
      </div>
    </div>
  );
}
